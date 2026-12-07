<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Campus;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Rule;

class CampusController extends Controller
{
    // 1. Get all campuses
    public function index(): JsonResponse
    {
        $campuses = Campus::select(
            'id',
            'name',
            'code',
            'address',
            'phone',
            'email',
            'is_active'
        )
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Campuses retrieved successfully.',
            'data' => $campuses,
        ], 200);
    }

    // 2. Create campus
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:150',
            'code' => 'required|string|max:20|unique:campuses,code',
            'address' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255',
            'is_active' => 'sometimes|boolean',
        ]);

        $validated['is_active'] = $validated['is_active'] ?? true;

        $campus = Campus::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Campus created successfully.',
            'data' => $campus,
        ], 201);
    }

    // 3. Get campus by ID
    public function show(Campus $campus): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Campus retrieved successfully.',
            'data' => $campus,
        ], 200);
    }

    // 4. Update campus
    public function update(Request $request, Campus $campus): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:150',
            'code' => [
                'sometimes',
                'required',
                'string',
                'max:20',
                Rule::unique('campuses', 'code')->ignore($campus->id),
            ],
            'address' => 'sometimes|nullable|string|max:255',
            'phone' => 'sometimes|nullable|string|max:20',
            'email' => 'sometimes|nullable|email|max:255',
            'is_active' => 'sometimes|boolean',
        ]);

        $campus->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Campus updated successfully.',
            'data' => $campus->fresh(),
        ], 200);
    }

    // 5. Delete campus
    public function destroy(Campus $campus): JsonResponse
    {
        if ($campus->departments()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete campus because it has departments.',
            ], 409);
        }

        $campus->delete();

        return response()->json([
            'success' => true,
            'message' => 'Campus deleted successfully.',
        ], 200);
    }
}
