<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::with(['campus:id,name,code', 'group:id,group_name'])
            ->where('email', $credentials['email'])
            ->first();

        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Email atau password tidak valid.'],
            ]);
        }

        if (!($user->is_active ?? true)) {
            return response()->json([
                'message' => 'Akun Anda belum memiliki izin login atau sedang dinonaktifkan oleh admin kampus.',
            ], 403);
        }

        if (!$user->canAccessPortal()) {
            return response()->json([
                'message' => 'Akun tidak memiliki izin mengakses portal.',
            ], 403);
        }

        $token = $user->createToken('cms-portal-token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => $this->formatUser($user),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user()->load(['campus:id,name,code', 'group:id,group_name']);

        return response()->json([
            'user' => $this->formatUser($user),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()?->currentAccessToken()?->delete();

        return response()->json(['message' => 'Berhasil keluar.']);
    }

    private function formatUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'campus_id' => $user->campus_id,
            'campus' => $user->campus,
            'group_id' => $user->group_id,
            'group' => $user->group,
            'is_active' => (bool) ($user->is_active ?? true),
        ];
    }
}
