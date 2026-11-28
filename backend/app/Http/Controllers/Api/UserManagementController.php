<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserManagementController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $actor = $request->user();
        $query = User::with(['campus:id,name,code', 'group:id,group_name'])
            ->latest('created_at');

        if (!$actor->isSuperAdmin()) {
            if (!$actor->campus_id) {
                return response()->json(['data' => []]);
            }
            $query->where('campus_id', $actor->campus_id)
                ->whereIn('role', [User::ROLE_STUDENT, User::ROLE_LECTURER, User::ROLE_EDITOR]);
        } elseif ($campusId = $request->integer('campus_id')) {
            $query->where('campus_id', $campusId);
        }

        if ($role = $request->string('role')->toString()) {
            $query->where('role', $role);
        }

        return response()->json(['data' => $query->get()]);
    }

    public function store(Request $request): JsonResponse
    {
        $actor = $request->user();

        if ($actor->isSuperAdmin()) {
            $validated = $request->validate([
                'name' => ['required', 'string', 'max:255'],
                'email' => ['required', 'email', 'max:255', 'unique:users,email'],
                'password' => ['required', 'string', 'min:6'],
                'role' => ['required', Rule::in([User::ROLE_ADMIN, User::ROLE_EDITOR, User::ROLE_LECTURER, User::ROLE_STUDENT])],
                'campus_id' => ['required', 'exists:campuses,id'],
                'group_id' => ['nullable', 'exists:kkn_groups,id'],
                'is_active' => ['sometimes', 'boolean'],
            ]);
        } else {
            if (!$actor->campus_id) {
                return response()->json([
                    'message' => 'Akun admin kampus belum terikat ke kampus tertentu.',
                ], 403);
            }

            $validated = $request->validate([
                'name' => ['required', 'string', 'max:255'],
                'email' => ['required', 'email', 'max:255', 'unique:users,email'],
                'password' => ['required', 'string', 'min:6'],
                'role' => ['sometimes', Rule::in([User::ROLE_STUDENT, User::ROLE_LECTURER, User::ROLE_EDITOR])],
                'group_id' => ['nullable', 'exists:kkn_groups,id'],
                'is_active' => ['sometimes', 'boolean'],
            ]);

            $validated['role'] = $validated['role'] ?? User::ROLE_STUDENT;
            $validated['campus_id'] = $actor->campus_id;
        }

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
            'campus_id' => $validated['campus_id'],
            'group_id' => $validated['group_id'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
        ])->load(['campus:id,name,code', 'group:id,group_name']);

        return response()->json(['data' => $user], 201);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $actor = $request->user();

        if (!$this->canManageTarget($actor, $user)) {
            return response()->json(['message' => 'Anda tidak memiliki izin mengubah akun ini.'], 403);
        }

        $rules = [
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'password' => ['nullable', 'string', 'min:6'],
            'group_id' => ['nullable', 'exists:kkn_groups,id'],
            'is_active' => ['sometimes', 'boolean'],
        ];

        if ($actor->isSuperAdmin()) {
            $rules['role'] = ['sometimes', Rule::in([User::ROLE_ADMIN, User::ROLE_EDITOR, User::ROLE_LECTURER, User::ROLE_STUDENT])];
            $rules['campus_id'] = ['sometimes', 'exists:campuses,id'];
        }

        $validated = $request->validate($rules);

        if (!empty($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        } else {
            unset($validated['password']);
        }

        $user->update($validated);

        return response()->json(['data' => $user->fresh(['campus:id,name,code', 'group:id,group_name'])]);
    }

    public function togglePrivilege(Request $request, User $user): JsonResponse
    {
        $actor = $request->user();

        if (!$this->canManageTarget($actor, $user)) {
            return response()->json(['message' => 'Anda tidak memiliki izin mengubah hak akses akun ini.'], 403);
        }

        $user->update(['is_active' => !$user->is_active]);

        return response()->json(['data' => $user->fresh(['campus:id,name,code', 'group:id,group_name'])]);
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        $actor = $request->user();

        if ($actor->id === $user->id) {
            return response()->json(['message' => 'Tidak dapat menghapus akun sendiri.'], 422);
        }

        if (!$this->canManageTarget($actor, $user)) {
            return response()->json(['message' => 'Anda tidak memiliki izin menghapus akun ini.'], 403);
        }

        $user->delete();

        return response()->json(['message' => 'Akun pengguna berhasil dihapus.']);
    }

    private function canManageTarget(User $actor, User $target): bool
    {
        if ($actor->isSuperAdmin()) {
            return !$target->isSuperAdmin();
        }

        return $actor->campus_id !== null
            && $actor->campus_id === $target->campus_id
            && in_array($target->role, [User::ROLE_STUDENT, User::ROLE_LECTURER, User::ROLE_EDITOR], true);
    }
}
