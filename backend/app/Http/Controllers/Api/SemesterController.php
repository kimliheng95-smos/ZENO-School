<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSemesterRequest;
use App\Http\Requests\UpdateSemesterRequest;
use App\Models\Semester;
use Illuminate\Http\JsonResponse;

class SemesterController extends Controller
{
    // Get all semesters
    public function index(): JsonResponse
    {
        $semesters = Semester::with('academicYear')->latest()->get();

        return response()->json([
            'success' => true,
            'message' => 'Semesters retrieved successfully.',
            'data' => $semesters,
        ], 200);
    }

    // Create semester
    public function store(StoreSemesterRequest $request): JsonResponse
    {
        $semester = Semester::create($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Semester created successfully.',
            'data' => $semester,
        ], 201);
    }

    // Get one semester
    public function show(Semester $semester): JsonResponse
    {
        $semester->load('academicYear');

        return response()->json([
            'success' => true,
            'message' => 'Semester retrieved successfully.',
            'data' => $semester,
        ], 200);
    }

    // Update semester
    public function update(
        UpdateSemesterRequest $request,
        Semester $semester
    ): JsonResponse {
        $semester->update($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Semester updated successfully.',
            'data' => $semester->fresh()->load('academicYear'),
        ], 200);
    }

    // Delete semester

    public function destroy(Semester $semester): JsonResponse
    {
        if (
            $semester->classes()->exists() ||
            $semester->courseOfferings()->exists()
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete this semester because it has classes or course offerings.',
            ], 409);
        }

        $semester->delete();

        return response()->json([
            'success' => true,
            'message' => 'Semester deleted successfully.',
        ], 200);
    }
}
