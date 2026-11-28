<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\KknGroup;
use App\Models\Report;
use App\Models\User;
use App\Services\DocumentProcessingService;
use App\Services\ReportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function __construct(
        private readonly ReportService $reportService,
        private readonly DocumentProcessingService $documentProcessingService,
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $actor = $request->user();
        $query = Report::with(['group.village', 'group.campus:id,name,code', 'categories'])->latest('updated_at');

        if (!$actor->isSuperAdmin() && $actor->campus_id) {
            $query->whereHas('group', fn ($g) => $g->where('campus_id', $actor->campus_id));
        }

        if ($search = $request->string('search')->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('abstract', 'like', "%{$search}%");
            });
        }

        if ($status = $request->string('status')->toString()) {
            $query->where('publication_status', $status);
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
            'title' => ['required', 'string', 'max:255'],
            'abstract' => ['nullable', 'string'],
            'content' => ['nullable', 'string'],
            'publication_status' => ['sometimes', 'in:draft,published,archived'],
            'category_ids' => ['sometimes', 'array'],
            'category_ids.*' => ['integer', 'exists:categories,id'],
            'report_file' => ['nullable', 'file', 'max:20480'],
        ]);

        $group = KknGroup::findOrFail($validated['group_id']);
        $this->ensureCampusAccess($request->user(), $group->campus_id);

        $report = $this->reportService->create($validated, $request->file('report_file'));

        return response()->json(['data' => $report], 201);
    }

    public function show(Request $request, Report $report): JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $report->group?->campus_id);

        return response()->json([
            'data' => $report->load(['group.village', 'group.campus:id,name,code', 'categories', 'presentations']),
        ]);
    }

    public function update(Request $request, Report $report): JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $report->group?->campus_id);

        $validated = $request->validate([
            'group_id' => ['sometimes', 'required', 'exists:kkn_groups,id'],
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'abstract' => ['nullable', 'string'],
            'content' => ['nullable', 'string'],
            'publication_status' => ['sometimes', 'in:draft,published,archived'],
            'category_ids' => ['sometimes', 'array'],
            'category_ids.*' => ['integer', 'exists:categories,id'],
            'report_file' => ['nullable', 'file', 'max:20480'],
        ]);

        if (isset($validated['group_id'])) {
            $targetGroup = KknGroup::findOrFail($validated['group_id']);
            $this->ensureCampusAccess($request->user(), $targetGroup->campus_id);
        }

        $updated = $this->reportService->update($report, $validated, $request->file('report_file'));

        return response()->json(['data' => $updated]);
    }

    public function publish(Request $request, Report $report): JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $report->group?->campus_id);

        return response()->json([
            'data' => $this->reportService->setPublicationStatus($report, Report::STATUS_PUBLISHED),
        ]);
    }

    public function unpublish(Request $request, Report $report): JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $report->group?->campus_id);

        return response()->json([
            'data' => $this->reportService->setPublicationStatus($report, Report::STATUS_DRAFT),
        ]);
    }

    public function destroy(Request $request, Report $report): JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $report->group?->campus_id);
        $this->reportService->delete($report);

        return response()->json(['message' => 'Laporan berhasil dihapus.']);
    }

    public function document(Request $request, Report $report): StreamedResponse|JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $report->group?->campus_id);

        if (!$report->report_file || !Storage::disk('local')->exists($report->report_file)) {
            return response()->json(['message' => 'Dokumen laporan tidak ditemukan.'], 404);
        }

        return Storage::disk('local')->response($report->report_file, basename($report->report_file), [
            'Content-Type' => $report->report_mime_type ?? 'application/octet-stream',
            'Content-Disposition' => 'inline; filename="' . basename($report->report_file) . '"',
        ]);
    }

    public function process(Request $request, Report $report): JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $report->group?->campus_id);
        $processed = $this->documentProcessingService->process($report);

        return response()->json(['data' => $processed]);
    }

    public function processingStatus(Request $request, Report $report): JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $report->group?->campus_id);

        return response()->json([
            'data' => [
                'id' => $report->id,
                'processing_status' => $report->processing_status,
                'extracted_metadata' => $report->extracted_metadata,
                'processing_error' => $report->processing_error,
                'extracted_text' => $report->extracted_text,
            ],
        ]);
    }

    private function ensureCampusAccess(User $actor, ?int $resourceCampusId): void
    {
        if (!$actor->isSuperAdmin() && $actor->campus_id !== null && $actor->campus_id !== $resourceCampusId) {
            abort(403, 'Anda hanya dapat mengelola laporan milik kampus Anda sendiri.');
        }
    }
}
