<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Major;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Rule;

class MajorController extends Controller
{
    // 1. Get all majors
    public function index(): JsonResponse
    {
        $majors = Major::select(
            'id',
            'department_id',
            'name',
            'code',
            'description',
            'duration_years',
            'is_active'
        )
            ->with('department:id,name,code')
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Majors retrieved successfully.',
            'data' => $majors,
        ], 200);
    }

    // 2. Create major
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'department_id' => 'required|integer|exists:departments,id',
            'name' => 'required|string|max:150',
            'code' => 'required|string|max:30|unique:majors,code',
            'description' => 'nullable|string',
            'duration_years' => 'sometimes|required|integer|min:1|max:255',
            'is_active' => 'sometimes|boolean',
        ]);

        $validated['duration_years'] = $validated['duration_years'] ?? 4;
        $validated['is_active'] = $validated['is_active'] ?? true;

        $major = Major::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Major created successfully.',
            'data' => $major->load('department:id,name,code'),
        ], 201);
    }

    // 3. Get major by ID
    public function show(Major $major): JsonResponse
    {
        $major->load('department:id,name,code');

        return response()->json([
            'success' => true,
            'message' => 'Major retrieved successfully.',
            'data' => $major,
        ], 200);
    }

    // 4. Update major
    public function update(
        Request $request,
        Major $major
    ): JsonResponse {
        $validated = $request->validate([
            'department_id' => 'sometimes|required|integer|exists:departments,id',
            'name' => 'sometimes|required|string|max:150',
            'code' => [
                'sometimes',
                'required',
                'string',
                'max:30',
                Rule::unique('majors', 'code')->ignore($major->id),
            ],
            'description' => 'sometimes|nullable|string',
            'duration_years' => 'sometimes|required|integer|min:1|max:255',
            'is_active' => 'sometimes|boolean',
        ]);

        $major->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Major updated successfully.',
            'data' => $major->fresh()->load('department:id,name,code'),
        ], 200);
    }

    // 5. Delete major
    public function destroy(Major $major): JsonResponse
    {
        if (
            $major->classes()->exists() ||
            $major->courses()->exists()
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete major because it has related classes or courses.',
            ], 409);
        }

        $major->delete();

        return response()->json([
            'success' => true,
            'message' => 'Major deleted successfully.',
        ], 200);
    }
}
