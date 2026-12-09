<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Campus;
use App\Models\Category;
use App\Models\KknGroup;
use App\Models\Media;
use App\Models\Presentation;
use App\Models\Program;
use App\Models\Report;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PublicController extends Controller
{
    public function home(): JsonResponse
    {
        return response()->json([
            'stats' => [
                'groups' => KknGroup::count(),
                'reports' => Report::published()->count(),
                'programs' => Program::count(),
                'media' => Media::count(),
                'presentations' => Presentation::where('status', Presentation::STATUS_PUBLISHED)->count(),
            ],
            'campuses' => Campus::where('is_active', true)
                ->withCount('groups')
                ->orderBy('id')
                ->get(['id', 'name', 'code', 'description']),
            'latest_reports' => Report::published()
                ->with(['group.village', 'group.campus', 'categories'])
                ->latest('published_at')
                ->limit(4)
                ->get(),
            'latest_programs' => Program::with(['group.village', 'group.campus'])
                ->withCount('media')
                ->latest('implementation_date')
                ->limit(4)
                ->get(),
            'latest_media' => Media::where('file_type', Media::TYPE_IMAGE)
                ->with('group')
                ->latest('created_at')
                ->limit(6)
                ->get(),
        ]);
    }

    public function groups(Request $request): JsonResponse
    {
        $query = KknGroup::with(['village', 'campus'])
            ->withCount([
                'reports' => fn ($q) => $q->where('publication_status', Report::STATUS_PUBLISHED),
                'programs',
                'media',
            ])
            ->orderByDesc('academic_year')
            ->orderBy('group_name');

        if ($campus = $request->string('campus')->toString()) {
            $this->applyCampusFilter($query, $campus, 'campus');
        }

        if ($search = $request->string('search')->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('group_name', 'like', "%{$search}%")
                    ->orWhere('leader_name', 'like', "%{$search}%")
                    ->orWhere('academic_year', 'like', "%{$search}%");
            });
        }

        return response()->json(['data' => $query->get()]);
    }

    public function reports(Request $request): JsonResponse
    {
        $query = Report::published()
            ->with(['group.village', 'group.campus', 'categories'])
            ->latest('published_at');

        if ($campus = $request->string('campus')->toString()) {
            $this->applyCampusFilter($query, $campus, 'group.campus');
        }

        if ($categorySlug = $request->string('category')->toString()) {
            $query->whereHas('categories', fn ($q) => $q->where('slug', $categorySlug));
        }

        if ($groupId = $request->integer('group_id')) {
            $query->where('group_id', $groupId);
        }

        if ($search = $request->string('search')->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('abstract', 'like', "%{$search}%");
            });
        }

        return response()->json([
            'data' => $query->get(),
            'categories' => Category::orderBy('name')->get(),
        ]);
    }

    public function reportDetail(string $slug): JsonResponse
    {
        $report = Report::published()
            ->where('slug', $slug)
            ->with(['group.village', 'categories'])
            ->firstOrFail();

        return response()->json(['data' => $report]);
    }

    public function reportDocument(string $slug): StreamedResponse|JsonResponse
    {
        $report = Report::published()->where('slug', $slug)->firstOrFail();

        if (!$report->report_file || !Storage::disk('local')->exists($report->report_file)) {
            return response()->json(['message' => 'Dokumen laporan tidak ditemukan.'], 404);
        }

        return Storage::disk('local')->response($report->report_file, basename($report->report_file), [
            'Content-Type' => $report->report_mime_type ?? 'application/octet-stream',
            'Content-Disposition' => 'inline; filename="' . basename($report->report_file) . '"',
        ]);
    }

    public function programs(Request $request): JsonResponse
    {
        $query = Program::with(['group.village', 'group.campus'])
            ->withCount('media')
            ->latest('implementation_date');

        if ($campus = $request->string('campus')->toString()) {
            $this->applyCampusFilter($query, $campus, 'group.campus');
        }

        if ($groupId = $request->integer('group_id')) {
            $query->where('group_id', $groupId);
        }

        if ($search = $request->string('search')->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        return response()->json(['data' => $query->get()]);
    }

    public function programDetail(Program $program): JsonResponse
    {
        return response()->json([
            'data' => $program->load(['group.village', 'media']),
        ]);
    }

    public function gallery(Request $request): JsonResponse
    {
        $query = Media::where('file_type', Media::TYPE_IMAGE)
            ->with(['group', 'program'])
            ->latest('created_at');

        if ($groupId = $request->integer('group_id')) {
            $query->where('group_id', $groupId);
        }

        return response()->json(['data' => $query->get()]);
    }

    public function videos(Request $request): JsonResponse
    {
        $query = Media::whereIn('file_type', [Media::TYPE_VIDEO, Media::TYPE_VIDEO_URL])
            ->with(['group', 'program'])
            ->latest('created_at');

        if ($groupId = $request->integer('group_id')) {
            $query->where('group_id', $groupId);
        }

        return response()->json(['data' => $query->get()]);
    }

    public function mediaFile(Media $media): StreamedResponse|JsonResponse
    {
        if ($media->file_type === Media::TYPE_VIDEO_URL) {
            return response()->json(['url' => $media->file_path]);
        }

        if (!Storage::disk('local')->exists($media->file_path)) {
            return response()->json(['message' => 'File media tidak ditemukan.'], 404);
        }

        return Storage::disk('local')->response($media->file_path, basename($media->file_path), [
            'Content-Type' => $media->mime_type ?? 'application/octet-stream',
        ]);
    }

    public function mediaThumbnail(Media $media): StreamedResponse|JsonResponse
    {
        $path = $media->thumbnail_path ?: $media->file_path;
        if ($media->file_type !== Media::TYPE_IMAGE || !Storage::disk('local')->exists($path)) {
            return response()->json(['message' => 'Thumbnail tidak ditemukan.'], 404);
        }

        return Storage::disk('local')->response($path, basename($path), [
            'Content-Type' => $media->thumbnail_path ? 'image/jpeg' : ($media->mime_type ?? 'image/jpeg'),
        ]);
    }

    public function presentations(): JsonResponse
    {
        $presentations = Presentation::where('status', Presentation::STATUS_PUBLISHED)
            ->with(['group.village', 'group.campus', 'report:id,title,slug'])
            ->latest('updated_at')
            ->get();

        return response()->json(['data' => $presentations]);
    }

    public function presentationDetail(Presentation $presentation): JsonResponse
    {
        if ($presentation->status !== Presentation::STATUS_PUBLISHED) {
            return response()->json(['message' => 'Presentasi tidak ditemukan.'], 404);
        }

        return response()->json([
            'data' => $presentation->load(['group.village', 'report:id,title,slug']),
        ]);
    }

    public function presentationDownload(Presentation $presentation, string $type): StreamedResponse|JsonResponse
    {
        if ($presentation->status !== Presentation::STATUS_PUBLISHED) {
            return response()->json(['message' => 'Presentasi tidak ditemukan.'], 404);
        }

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

    public function search(Request $request): JsonResponse
    {
        $q = trim($request->string('q')->toString());

        if ($q === '') {
            return response()->json([
                'query' => '',
                'reports' => [],
                'programs' => [],
                'groups' => [],
            ]);
        }

        $reports = Report::published()
            ->with(['group.village', 'categories'])
            ->where(function ($query) use ($q) {
                $query->where('title', 'like', "%{$q}%")
                    ->orWhere('abstract', 'like', "%{$q}%")
                    ->orWhere('content', 'like', "%{$q}%");
            })
            ->limit(20)
            ->get();

        $programs = Program::with('group.village')
            ->where(function ($query) use ($q) {
                $query->where('title', 'like', "%{$q}%")
                    ->orWhere('description', 'like', "%{$q}%")
                    ->orWhere('objectives', 'like', "%{$q}%");
            })
            ->limit(20)
            ->get();

        $groups = KknGroup::with('village')
            ->where(function ($query) use ($q) {
                $query->where('group_name', 'like', "%{$q}%")
                    ->orWhere('description', 'like', "%{$q}%")
                    ->orWhere('leader_name', 'like', "%{$q}%");
            })
            ->limit(20)
            ->get();

        return response()->json([
            'query' => $q,
            'reports' => $reports,
            'programs' => $programs,
            'groups' => $groups,
        ]);
    }

    private function applyCampusFilter($query, string $campus, string $relation): void
    {
        $codes = in_array(strtolower($campus), ['unpatti', 'umpati'], true)
            ? ['unpatti', 'umpati']
            : [$campus];

        $query->whereHas($relation, fn ($q) => $q->whereIn('code', $codes));
    }
}
