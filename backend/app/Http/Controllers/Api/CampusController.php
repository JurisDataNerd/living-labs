<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Campus;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CampusController extends Controller
{
    public function index(): JsonResponse
    {
        $campuses = Campus::withCount(['users', 'groups'])
            ->orderBy('name')
            ->get();

        return response()->json(['data' => $campuses]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'code' => ['nullable', 'string', 'max:50', 'unique:campuses,code'],
            'description' => ['nullable', 'string'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $code = !empty($validated['code']) ? $validated['code'] : Str::slug($validated['name']);
        $base = $code ?: 'campus';
        $counter = 1;
        while (Campus::where('code', $code)->exists()) {
            $code = $base . '-' . $counter++;
        }

        $campus = Campus::create([
            'name' => $validated['name'],
            'code' => $code,
            'description' => $validated['description'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return response()->json(['data' => $campus], 201);
    }

    public function update(Request $request, Campus $campus): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $campus->update($validated);

        return response()->json(['data' => $campus]);
    }

    public function destroy(Campus $campus): JsonResponse
    {
        if ($campus->users()->exists() || $campus->groups()->exists()) {
            return response()->json([
                'message' => 'Kampus tidak dapat dihapus karena masih memiliki admin, mahasiswa, atau kelompok KKN.',
            ], 422);
        }

        $campus->delete();

        return response()->json(['message' => 'Kampus berhasil dihapus.']);
    }
}
