<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\StudentTask;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LecturerMandateController extends Controller
{
    private const RELATIONS = [
        'user:id,name,email',
        'assignedBy:id,name,email',
        'verifiedBy:id,name,email',
        'program:id,title',
        'group:id,group_name',
    ];

    public function students(Request $request): JsonResponse
    {
        $actor = $request->user();
        $query = User::with('group:id,group_name')
            ->where('role', User::ROLE_STUDENT)
            ->orderBy('name');

        if (!$actor->isSuperAdmin()) {
            if (!$actor->campus_id) {
                return response()->json(['data' => []]);
            }
            $query->where('campus_id', $actor->campus_id);
        }

        return response()->json(['data' => $query->get(['id', 'name', 'email', 'campus_id', 'group_id', 'is_active'])]);
    }

    public function index(Request $request): JsonResponse
    {
        $actor = $request->user();
        $query = StudentTask::with(self::RELATIONS)->latest('created_at');

        if ($actor->isLecturer()) {
            if (!$actor->campus_id) {
                return response()->json(['data' => []]);
            }
            $query->where('campus_id', $actor->campus_id)
                ->where(function ($q) use ($actor) {
                    $q->where('assigned_by', $actor->id)
                        ->orWhereNotNull('submitted_at');
                });
        } elseif (!$actor->isSuperAdmin() && $actor->campus_id) {
            $query->where('campus_id', $actor->campus_id);
        }

        return response()->json(['data' => $query->get()]);
    }

    public function store(Request $request): JsonResponse
    {
        $actor = $request->user();

        $validated = $request->validate([
            'student_id' => ['required', 'exists:users,id'],
            'title' => ['required', 'string', 'max:255'],
            'plan_notes' => ['nullable', 'string'],
            'due_date' => ['nullable', 'date'],
            'program_id' => ['nullable', 'exists:programs,id'],
        ]);

        $student = User::findOrFail($validated['student_id']);

        if ($student->role !== User::ROLE_STUDENT) {
            return response()->json(['message' => 'Mandat hanya dapat diberikan kepada akun mahasiswa.'], 422);
        }

        if (!$actor->isSuperAdmin() && $actor->campus_id !== $student->campus_id) {
            return response()->json(['message' => 'Dosen hanya dapat memberi mandat kepada mahasiswa di kampusnya sendiri.'], 403);
        }

        $task = StudentTask::create([
            'user_id' => $student->id,
            'assigned_by' => $actor->id,
            'campus_id' => $student->campus_id,
            'group_id' => $student->group_id,
            'program_id' => $validated['program_id'] ?? null,
            'is_mandate' => true,
            'title' => $validated['title'],
            'plan_notes' => $validated['plan_notes'] ?? null,
            'status' => StudentTask::STATUS_PLANNED,
            'verification_status' => StudentTask::VERIFY_PENDING,
            'due_date' => $validated['due_date'] ?? null,
        ])->load(self::RELATIONS);

        return response()->json(['data' => $task], 201);
    }

    public function verify(Request $request, StudentTask $task): JsonResponse
    {
        $actor = $request->user();

        if (!$actor->isSuperAdmin() && ($actor->campus_id === null || $actor->campus_id !== $task->campus_id)) {
            return response()->json(['message' => 'Anda tidak memiliki izin memverifikasi tugas mahasiswa kampus lain.'], 403);
        }

        $validated = $request->validate([
            'verified' => ['required', 'boolean'],
            'verification_notes' => ['nullable', 'string'],
        ]);

        if ($validated['verified']) {
            if (!$task->hasAllEvidence()) {
                return response()->json([
                    'message' => 'Mahasiswa belum mengunggah seluruh bukti (Laporan, Foto, dan PPT).',
                ], 422);
            }

            $task->update([
                'verification_status' => StudentTask::VERIFY_VERIFIED,
                'verified_by' => $actor->id,
                'verified_at' => now(),
                'verification_notes' => $validated['verification_notes'] ?? null,
                'status' => StudentTask::STATUS_COMPLETED,
                'completed_at' => $task->completed_at ?? now(),
            ]);
        } else {
            $task->update([
                'verification_status' => StudentTask::VERIFY_REJECTED,
                'verified_by' => $actor->id,
                'verified_at' => now(),
                'verification_notes' => $validated['verification_notes'] ?? null,
                'status' => StudentTask::STATUS_IN_PROGRESS,
                'completed_at' => null,
            ]);
        }

        return response()->json(['data' => $task->fresh(self::RELATIONS)]);
    }

    public function destroy(Request $request, StudentTask $task): JsonResponse
    {
        $actor = $request->user();

        if (!$task->is_mandate) {
            return response()->json(['message' => 'Bukan tugas mandat.'], 422);
        }

        if (!$actor->isSuperAdmin() && $task->assigned_by !== $actor->id) {
            return response()->json(['message' => 'Anda tidak memiliki izin menghapus mandat ini.'], 403);
        }

        $task->delete();

        return response()->json(['message' => 'Mandat berhasil dihapus.']);
    }
}
