<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\StudentTask;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class StudentTaskController extends Controller
{
    private const TASK_RELATIONS = [
        'user:id,name,email',
        'assignedBy:id,name,email',
        'verifiedBy:id,name,email',
        'program:id,title',
        'group:id,group_name',
    ];

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $scope = $request->string('scope')->toString();

        $query = StudentTask::with(self::TASK_RELATIONS)
            ->latest('created_at');

        if ($scope === 'campus' && $user->isAdmin()) {
            if (!$user->isSuperAdmin() && $user->campus_id) {
                $query->where('campus_id', $user->campus_id);
            }
        } else {
            $query->where('user_id', $user->id);
        }

        if ($status = $request->string('status')->toString()) {
            $query->where('status', $status);
        }

        return response()->json(['data' => $query->get()]);
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'plan_notes' => ['nullable', 'string'],
            'status' => ['sometimes', 'in:planned,in_progress'],
            'due_date' => ['nullable', 'date'],
            'program_id' => ['nullable', 'exists:programs,id'],
        ]);

        $task = StudentTask::create([
            'user_id' => $user->id,
            'campus_id' => $user->campus_id,
            'group_id' => $user->group_id,
            'program_id' => $validated['program_id'] ?? null,
            'title' => $validated['title'],
            'plan_notes' => $validated['plan_notes'] ?? null,
            'status' => $validated['status'] ?? StudentTask::STATUS_PLANNED,
            'due_date' => $validated['due_date'] ?? null,
            'verification_status' => StudentTask::VERIFY_PENDING,
        ])->load(self::TASK_RELATIONS);

        return response()->json(['data' => $task], 201);
    }

    public function update(Request $request, StudentTask $task): JsonResponse
    {
        if ($task->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Anda hanya dapat mengubah tugas milik sendiri.'], 403);
        }

        if ($task->is_mandate) {
            return response()->json(['message' => 'Mandat dari dosen bersifat hanya baca dan tidak dapat diubah oleh mahasiswa.'], 403);
        }

        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'plan_notes' => ['nullable', 'string'],
            'status' => ['sometimes', 'in:planned,in_progress,completed'],
            'due_date' => ['nullable', 'date'],
            'program_id' => ['nullable', 'exists:programs,id'],
        ]);

        if (($validated['status'] ?? null) === StudentTask::STATUS_COMPLETED && !$task->hasAllEvidence()) {
            return response()->json([
                'message' => 'Untuk menandai selesai, Anda wajib mengunggah Laporan, Foto, dan PPT terlebih dahulu.',
            ], 422);
        }

        if (isset($validated['status'])) {
            $validated['completed_at'] = $validated['status'] === StudentTask::STATUS_COMPLETED
                ? ($task->completed_at ?? now())
                : null;
        }

        $task->update($validated);

        return response()->json(['data' => $task->fresh(self::TASK_RELATIONS)]);
    }

    public function uploadEvidence(Request $request, StudentTask $task): JsonResponse
    {
        if ($task->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Anda hanya dapat mengunggah bukti untuk tugas milik sendiri.'], 403);
        }

        $request->validate([
            'report_file' => ['nullable', 'file', 'max:20480'],
            'photo_file' => ['nullable', 'file', 'max:10240'],
            'ppt_file' => ['nullable', 'file', 'max:30720'],
        ]);

        if (!$request->hasFile('report_file') && !$request->hasFile('photo_file') && !$request->hasFile('ppt_file')) {
            throw ValidationException::withMessages([
                'files' => ['Pilih minimal satu berkas (Laporan, Foto, atau PPT) untuk diunggah.'],
            ]);
        }

        $updates = [];

        if ($file = $request->file('report_file')) {
            $updates['submission_report_path'] = $this->storeEvidenceFile(
                $file,
                'report',
                $task->submission_report_path
            );
        }

        if ($file = $request->file('photo_file')) {
            $updates['submission_photo_path'] = $this->storeEvidenceFile(
                $file,
                'photo',
                $task->submission_photo_path
            );
        }

        if ($file = $request->file('ppt_file')) {
            $updates['submission_ppt_path'] = $this->storeEvidenceFile(
                $file,
                'ppt',
                $task->submission_ppt_path
            );
        }

        $task->fill($updates);

        if ($task->hasAllEvidence()) {
            $task->submitted_at = now();
            $task->verification_status = StudentTask::VERIFY_PENDING;
            if ($task->status === StudentTask::STATUS_PLANNED) {
                $task->status = StudentTask::STATUS_IN_PROGRESS;
            }
        }

        $task->save();

        return response()->json(['data' => $task->fresh(self::TASK_RELATIONS)]);
    }

    public function toggleComplete(Request $request, StudentTask $task): JsonResponse
    {
        if ($task->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Anda hanya dapat mengubah tugas milik sendiri.'], 403);
        }

        $isCompleted = $task->status === StudentTask::STATUS_COMPLETED;
        if (!$isCompleted && !$task->hasAllEvidence()) {
            return response()->json([
                'message' => 'Untuk menandai selesai, Anda wajib mengunggah Laporan, Foto, dan PPT terlebih dahulu.',
            ], 422);
        }

        $task->update([
            'status' => $isCompleted ? StudentTask::STATUS_IN_PROGRESS : StudentTask::STATUS_COMPLETED,
            'completed_at' => $isCompleted ? null : now(),
        ]);

        return response()->json(['data' => $task->fresh(self::TASK_RELATIONS)]);
    }

    public function downloadEvidence(Request $request, StudentTask $task, string $type): StreamedResponse|JsonResponse
    {
        $user = $request->user();
        $canView = $task->user_id === $user->id
            || $user->isSuperAdmin()
            || (($user->isLecturer() || $user->isAdmin()) && $user->campus_id !== null && $user->campus_id === $task->campus_id);

        if (!$canView) {
            return response()->json(['message' => 'Anda tidak memiliki izin mengakses berkas ini.'], 403);
        }

        $path = match ($type) {
            'report' => $task->submission_report_path,
            'photo' => $task->submission_photo_path,
            'ppt' => $task->submission_ppt_path,
            default => null,
        };

        if (!$path || !Storage::disk('local')->exists($path)) {
            return response()->json(['message' => 'Berkas bukti tidak ditemukan.'], 404);
        }

        return Storage::disk('local')->response($path, basename($path));
    }

    public function destroy(Request $request, StudentTask $task): JsonResponse
    {
        if ($task->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Anda hanya dapat menghapus tugas milik sendiri.'], 403);
        }

        if ($task->is_mandate) {
            return response()->json(['message' => 'Mandat dari dosen tidak dapat dihapus oleh mahasiswa.'], 403);
        }

        foreach ([$task->submission_report_path, $task->submission_photo_path, $task->submission_ppt_path] as $path) {
            if ($path) {
                Storage::disk('local')->delete($path);
            }
        }

        $task->delete();

        return response()->json(['message' => 'Tugas berhasil dihapus.']);
    }

    private function storeEvidenceFile(UploadedFile $file, string $type, ?string $oldPath): string
    {
        $finfo = new \finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($file->getRealPath()) ?: '';

        if ($type === 'report') {
            $isDocxZip = $mime === 'application/zip' && $this->zipContains($file->getRealPath(), 'word/document.xml');
            if ($mime === 'application/pdf') {
                $ext = 'pdf';
            } elseif ($mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || $isDocxZip) {
                $ext = 'docx';
            } else {
                throw ValidationException::withMessages(['report_file' => ['Laporan harus berupa file PDF atau DOCX yang valid.']]);
            }
        } elseif ($type === 'photo') {
            $ext = match ($mime) {
                'image/jpeg' => 'jpg',
                'image/png' => 'png',
                'image/webp' => 'webp',
                default => throw ValidationException::withMessages(['photo_file' => ['Foto harus berupa JPG, PNG, atau WEBP yang valid.']]),
            };
        } else {
            if ($mime === 'application/vnd.openxmlformats-officedocument.presentationml.presentation' || $mime === 'application/zip') {
                $ext = 'pptx';
            } elseif ($mime === 'application/pdf') {
                $ext = 'pdf';
            } else {
                throw ValidationException::withMessages(['ppt_file' => ['PPT harus berupa file PPTX atau PDF yang valid.']]);
            }
        }

        if ($oldPath) {
            Storage::disk('local')->delete($oldPath);
        }

        return $file->storeAs("task-evidence/{$type}", Str::uuid() . '.' . $ext, 'local');
    }

    private function zipContains(string $path, string $entry): bool
    {
        $zip = new \ZipArchive();
        if ($zip->open($path) !== true) {
            return false;
        }
        $found = $zip->locateName($entry) !== false;
        $zip->close();

        return $found;
    }
}
