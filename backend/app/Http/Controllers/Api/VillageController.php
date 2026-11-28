<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Village;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VillageController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Village::withCount('groups')->orderBy('village_name');

        if ($search = $request->string('search')->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('village_name', 'like', "%{$search}%")
                    ->orWhere('district', 'like', "%{$search}%")
                    ->orWhere('regency', 'like', "%{$search}%");
            });
        }

        return response()->json(['data' => $query->get()]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'village_name' => ['required', 'string', 'max:255'],
            'district' => ['required', 'string', 'max:255'],
            'regency' => ['required', 'string', 'max:255'],
            'province' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
        ]);

        $village = Village::create($validated);

        return response()->json(['data' => $village], 201);
    }

    public function show(Village $village): JsonResponse
    {
        return response()->json(['data' => $village->load('groups')]);
    }

    public function update(Request $request, Village $village): JsonResponse
    {
        $validated = $request->validate([
            'village_name' => ['sometimes', 'required', 'string', 'max:255'],
            'district' => ['sometimes', 'required', 'string', 'max:255'],
            'regency' => ['sometimes', 'required', 'string', 'max:255'],
            'province' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
        ]);

        $village->update($validated);

        return response()->json(['data' => $village]);
    }

    public function destroy(Village $village): JsonResponse
    {
        if ($village->groups()->exists()) {
            return response()->json([
                'message' => 'Desa tidak dapat dihapus karena masih terhubung dengan kelompok KKN.',
            ], 422);
        }

        $village->delete();

        return response()->json(['message' => 'Desa berhasil dihapus.']);
    }
}
