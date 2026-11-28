<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\KknGroup;
use App\Models\Presentation;
use App\Models\Report;
use App\Models\User;
use App\Services\PresentationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PresentationController extends Controller
{
    public function __construct(private readonly PresentationService $presentationService)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $actor = $request->user();
        $query = Presentation::with(['group.village', 'group.campus:id,name,code', 'report:id,title,slug'])
            ->latest('updated_at');

        if (!$actor->isSuperAdmin() && $actor->campus_id) {
            $query->whereHas('group', fn ($g) => $g->where('campus_id', $actor->campus_id));
        }

        if ($groupId = $request->integer('group_id')) {
            $query->where('group_id', $groupId);
        }

        return response()->json(['data' => $query->get()]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'group_id' => ['required', 'exists:kkn_groups,id'],
            'report_id' => ['nullable', 'exists:reports,id'],
            'title' => ['required', 'string', 'max:255'],
            'status' => ['sometimes', 'in:draft,published'],
            'presentation_data' => ['sometimes', 'array'],
            'pptx_file' => ['nullable', 'file', 'max:30720'],
            'pdf_file' => ['nullable', 'file', 'max:30720'],
        ]);

        $group = KknGroup::findOrFail($validated['group_id']);
        $this->ensureCampusAccess($request->user(), $group->campus_id);

        $presentation = $this->presentationService->createManual(
            $validated,
            $request->file('pptx_file'),
            $request->file('pdf_file')
        );

        return response()->json(['data' => $presentation], 201);
    }

    public function show(Request $request, Presentation $presentation): JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $presentation->group?->campus_id);

        return response()->json([
            'data' => $presentation->load(['group.village', 'group.campus:id,name,code', 'report:id,title,slug']),
        ]);
    }

    public function update(Request $request, Presentation $presentation): JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $presentation->group?->campus_id);

        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'status' => ['sometimes', 'in:draft,published'],
            'presentation_data' => ['sometimes', 'array'],
        ]);

        $updated = $this->presentationService->update($presentation, $validated);

        return response()->json(['data' => $updated]);
    }

    public function generateFromReport(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'report_id' => ['required', 'exists:reports,id'],
            'title' => ['nullable', 'string', 'max:255'],
        ]);

        $report = Report::with('group')->findOrFail($validated['report_id']);
        $this->ensureCampusAccess($request->user(), $report->group?->campus_id);

        $presentation = $this->presentationService->generateFromReport($report, $validated['title'] ?? null);

        return response()->json(['data' => $presentation], 201);
    }

    public function publish(Request $request, Presentation $presentation): JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $presentation->group?->campus_id);
        $presentation->update(['status' => Presentation::STATUS_PUBLISHED]);

        return response()->json(['data' => $presentation->fresh(['group.village', 'group.campus:id,name,code', 'report:id,title,slug'])]);
    }

    public function unpublish(Request $request, Presentation $presentation): JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $presentation->group?->campus_id);
        $presentation->update(['status' => Presentation::STATUS_DRAFT]);

        return response()->json(['data' => $presentation->fresh(['group.village', 'group.campus:id,name,code', 'report:id,title,slug'])]);
    }

    public function destroy(Request $request, Presentation $presentation): JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $presentation->group?->campus_id);
        $this->presentationService->delete($presentation);

        return response()->json(['message' => 'Presentasi berhasil dihapus.']);
    }

    public function uploadExport(Request $request, Presentation $presentation): JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $presentation->group?->campus_id);

        $request->validate([
            'pptx_file' => ['nullable', 'file', 'max:30720'],
            'pdf_file' => ['nullable', 'file', 'max:30720'],
        ]);

        $updated = $this->presentationService->saveExportedFiles(
            $presentation,
            $request->file('pptx_file'),
            $request->file('pdf_file')
        );

        return response()->json(['data' => $updated]);
    }

    public function download(Request $request, Presentation $presentation, string $type): StreamedResponse|JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $presentation->group?->campus_id);

        if (!in_array($type, ['pptx', 'pdf'], true)) {
            return response()->json(['message' => 'Tipe ekspor tidak valid.'], 422);
        }

        $path = $type === 'pptx' ? $presentation->pptx_path : $presentation->pdf_path;
        if (!$path || !Storage::disk('local')->exists($path)) {
            return response()->json(['message' => 'Berkas presentasi belum tersedia.'], 404);
        }

        $filename = (Str::slug($presentation->title) ?: 'presentasi') . '.' . $type;
        $mime = $type === 'pptx'
            ? 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
            : 'application/pdf';

        return Storage::disk('local')->download($path, $filename, [
            'Content-Type' => $mime,
        ]);
    }

    private function ensureCampusAccess(User $actor, ?int $resourceCampusId): void
    {
        if (!$actor->isSuperAdmin() && $actor->campus_id !== null && $actor->campus_id !== $resourceCampusId) {
            abort(403, 'Anda hanya dapat mengelola presentasi milik kampus Anda sendiri.');
        }
    }
}
