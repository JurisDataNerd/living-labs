<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\KknGroup;
use App\Models\Program;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProgramController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $actor = $request->user();
        $query = Program::with(['group.village', 'group.campus:id,name,code'])
            ->withCount('media')
            ->latest('implementation_date');

        if (!$actor->isSuperAdmin() && $actor->campus_id) {
            $query->whereHas('group', fn ($g) => $g->where('campus_id', $actor->campus_id));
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

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'group_id' => ['required', 'exists:kkn_groups,id'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'objectives' => ['nullable', 'string'],
            'implementation_date' => ['nullable', 'date'],
            'results' => ['nullable', 'string'],
            'impact' => ['nullable', 'string'],
        ]);

        $group = KknGroup::findOrFail($validated['group_id']);
        $this->ensureCampusAccess($request->user(), $group->campus_id);

        $program = Program::create($validated)->load(['group.village', 'group.campus:id,name,code']);

        return response()->json(['data' => $program], 201);
    }

    public function show(Request $request, Program $program): JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $program->group?->campus_id);

        return response()->json(['data' => $program->load(['group.village', 'group.campus:id,name,code', 'media'])]);
    }

    public function update(Request $request, Program $program): JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $program->group?->campus_id);

        $validated = $request->validate([
            'group_id' => ['sometimes', 'required', 'exists:kkn_groups,id'],
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'objectives' => ['nullable', 'string'],
            'implementation_date' => ['nullable', 'date'],
            'results' => ['nullable', 'string'],
            'impact' => ['nullable', 'string'],
        ]);

        if (isset($validated['group_id'])) {
            $targetGroup = KknGroup::findOrFail($validated['group_id']);
            $this->ensureCampusAccess($request->user(), $targetGroup->campus_id);
        }

        $program->update($validated);

        return response()->json(['data' => $program->fresh(['group.village', 'group.campus:id,name,code'])]);
    }

    public function destroy(Request $request, Program $program): JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $program->group?->campus_id);
        $program->delete();

        return response()->json(['message' => 'Program kerja berhasil dihapus.']);
    }

    private function ensureCampusAccess(User $actor, ?int $resourceCampusId): void
    {
        if (!$actor->isSuperAdmin() && $actor->campus_id !== null && $actor->campus_id !== $resourceCampusId) {
            abort(403, 'Anda hanya dapat mengelola program kerja milik kampus Anda sendiri.');
        }
    }
}
