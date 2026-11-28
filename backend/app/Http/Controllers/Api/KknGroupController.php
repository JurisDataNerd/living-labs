<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\KknGroup;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class KknGroupController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $actor = $request->user();
        $query = KknGroup::with(['village', 'campus:id,name,code'])
            ->withCount(['reports', 'programs', 'media', 'presentations'])
            ->latest('created_at');

        if (!$actor->isSuperAdmin() && $actor->campus_id) {
            $query->where('campus_id', $actor->campus_id);
        } elseif ($campusId = $request->integer('campus_id')) {
            $query->where('campus_id', $campusId);
        }

        if ($search = $request->string('search')->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('group_name', 'like', "%{$search}%")
                    ->orWhere('leader_name', 'like', "%{$search}%")
                    ->orWhere('academic_year', 'like', "%{$search}%");
            });
        }

        if ($status = $request->string('status')->toString()) {
            $query->where('status', $status);
        }

        return response()->json(['data' => $query->get()]);
    }

    public function store(Request $request): JsonResponse
    {
        $actor = $request->user();

        $validated = $request->validate([
            'group_name' => ['required', 'string', 'max:255'],
            'academic_year' => ['required', 'string', 'max:20'],
            'period' => ['required', 'string', 'max:50'],
            'village_id' => ['required', 'exists:villages,id'],
            'campus_id' => ['nullable', 'exists:campuses,id'],
            'description' => ['nullable', 'string'],
            'leader_name' => ['required', 'string', 'max:255'],
            'status' => ['sometimes', 'in:active,completed,archived'],
        ]);

        if (!$actor->isSuperAdmin() && $actor->campus_id) {
            $validated['campus_id'] = $actor->campus_id;
        }

        $group = KknGroup::create($validated)->load(['village', 'campus:id,name,code']);

        return response()->json(['data' => $group], 201);
    }

    public function show(Request $request, KknGroup $group): JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $group->campus_id);

        return response()->json([
            'data' => $group->load(['village', 'campus:id,name,code', 'reports', 'programs', 'media']),
        ]);
    }

    public function update(Request $request, KknGroup $group): JsonResponse
    {
        $actor = $request->user();
        $this->ensureCampusAccess($actor, $group->campus_id);

        $validated = $request->validate([
            'group_name' => ['sometimes', 'required', 'string', 'max:255'],
            'academic_year' => ['sometimes', 'required', 'string', 'max:20'],
            'period' => ['sometimes', 'required', 'string', 'max:50'],
            'village_id' => ['sometimes', 'required', 'exists:villages,id'],
            'campus_id' => ['nullable', 'exists:campuses,id'],
            'description' => ['nullable', 'string'],
            'leader_name' => ['sometimes', 'required', 'string', 'max:255'],
            'status' => ['sometimes', 'in:active,completed,archived'],
        ]);

        if (!$actor->isSuperAdmin()) {
            unset($validated['campus_id']);
        }

        $group->update($validated);

        return response()->json(['data' => $group->fresh(['village', 'campus:id,name,code'])]);
    }

    public function destroy(Request $request, KknGroup $group): JsonResponse
    {
        $this->ensureCampusAccess($request->user(), $group->campus_id);
        $group->delete();

        return response()->json(['message' => 'Kelompok KKN berhasil dihapus.']);
    }

    private function ensureCampusAccess(User $actor, ?int $resourceCampusId): void
    {
        if (!$actor->isSuperAdmin() && $actor->campus_id !== null && $actor->campus_id !== $resourceCampusId) {
            abort(403, 'Anda hanya dapat mengelola kelompok KKN di kampus Anda sendiri.');
        }
    }
}
