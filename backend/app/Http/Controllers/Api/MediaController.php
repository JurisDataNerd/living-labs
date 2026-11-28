<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\KknGroup;
use App\Models\Media;
use App\Models\User;
use App\Services\MediaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class MediaController extends Controller
{
    public function __construct(private readonly MediaService $mediaService)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $actor = $request->user();
        $query = Media::with(['group.campus:id,name,code', 'program'])->latest('created_at');

        if (!$actor->isSuperAdmin() && $actor->campus_id) {
            $query->whereHas('group', fn ($g) => $g->where('campus_id', $actor->campus_id));
        }

        if ($fileType = $request->string('file_type')->toString()) {
            $query->where('file_type', $fileType);
        }

        if ($groupId = $request->integer('group_id')) {
            $query->where('group_id', $groupId);
        }

        if ($programId = $request->integer('program_id')) {
            $query->where('program_id', $programId);
        }

        if ($search = $request->string('search')->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        return response()->json(['data' => $query->get()]);
    }

    public function store(Request $request): JsonResponse
    {
        if ($request->filled('video_url')) {
            $validated = $request->validate([
                'group_id' => ['required', 'exists:kkn_groups,id'],
                'program_id' => ['nullable', 'exists:programs,id'],
                'title' => ['required', 'string', 'max:255'],
                'description' => ['nullable', 'string'],
                'taken_at' => ['nullable', 'date'],
                'video_url' => ['required', 'url', 'max:1000'],
            ]);

            $group = KknGroup::findOrFail($validated['group_id']);
            $this->ensureCampusAccess($request->user(), $group->campus_id);

            $media = $this->mediaService->createVideoUrl($validated);

            return response()->json(['data' => [$media]], 201);
        }

        $validated = $request->validate([
            'group_id' => ['required', 'exists:kkn_groups,id'],
            'program_id' => ['nullable', 'exists:programs,id'],
            'title' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'taken_at' => ['nullable', 'date'],
            'files' => ['required', 'array', 'min:1', 'max:10'],
            'files.*' => ['required', 'file', 'max:25600'],
        ]);

        $group = KknGroup::findOrFail($validated['group_id']);
        $this->ensureCampusAccess($request->user(), $group->campus_id);

        $created = $this->mediaService->uploadFiles($request->file('files'), $validated);

        return response()->json(['data' => $created], 201);
    }

    public function update(Request $request, Media $media): JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $media->group?->campus_id);

        $validated = $request->validate([
            'group_id' => ['sometimes', 'required', 'exists:kkn_groups,id'],
            'program_id' => ['nullable', 'exists:programs,id'],
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'taken_at' => ['nullable', 'date'],
        ]);

        if (isset($validated['group_id'])) {
            $targetGroup = KknGroup::findOrFail($validated['group_id']);
            $this->ensureCampusAccess($request->user(), $targetGroup->campus_id);
        }

        $media->update($validated);

        return response()->json(['data' => $media->fresh(['group.campus:id,name,code', 'program'])]);
    }

    public function destroy(Request $request, Media $media): JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $media->group?->campus_id);
        $this->mediaService->delete($media);

        return response()->json(['message' => 'Media berhasil dihapus.']);
    }

    public function file(Request $request, Media $media): StreamedResponse|JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $media->group?->campus_id);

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

    public function thumbnail(Request $request, Media $media): StreamedResponse|JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $media->group?->campus_id);

        $path = $media->thumbnail_path ?: $media->file_path;
        if ($media->file_type !== Media::TYPE_IMAGE || !Storage::disk('local')->exists($path)) {
            return response()->json(['message' => 'Thumbnail tidak ditemukan.'], 404);
        }

        return Storage::disk('local')->response($path, basename($path), [
            'Content-Type' => $media->thumbnail_path ? 'image/jpeg' : ($media->mime_type ?? 'image/jpeg'),
        ]);
    }

    private function ensureCampusAccess(User $actor, ?int $resourceCampusId): void
    {
        if (!$actor->isSuperAdmin() && $actor->campus_id !== null && $actor->campus_id !== $resourceCampusId) {
            abort(403, 'Anda hanya dapat mengelola media milik kampus Anda sendiri.');
        }
    }
}
