<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreUniversityClassRequest;
use App\Http\Requests\UpdateUniversityClassRequest;
use App\Models\UniversityClass;
use Illuminate\Http\JsonResponse;

class UniversityClassController extends Controller
{
    // Get all classes
    public function index(): JsonResponse
    {
        $classes = UniversityClass::with([
            'major',
            'academicYear',
            'semester'
        ])->latest()->get();

        return response()->json([
            'success' => true,
            'message' => 'Classes retrieved successfully.',
            'data' => $classes,
        ], 200);
    }

    // Create class
    public function store(StoreUniversityClassRequest $request): JsonResponse
    {
        $class = UniversityClass::create($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Class created successfully.',
            'data' => $class->load([
                'major',
                'academicYear',
                'semester'
            ]),
        ], 201);
    }

    // Get one class
    public function show(UniversityClass $university_class): JsonResponse
    {
        $university_class->load([
            'major',
            'academicYear',
            'semester'
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Class retrieved successfully.',
            'data' => $university_class,
        ], 200);
    }

    // Update class
    public function update(
        UpdateUniversityClassRequest $request,
        UniversityClass $university_class
    ): JsonResponse {
        $university_class->update($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Class updated successfully.',
            'data' => $university_class->fresh()->load([
                'major',
                'academicYear',
                'semester'
            ]),
        ], 200);
    }

    // Delete class

    public function destroy(UniversityClass $university_class): JsonResponse
    {
        if (
            $university_class->students()->exists() ||
            $university_class->courseOfferings()->exists()
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete this class because it has students or course offerings.',
            ], 409);
        }

        $university_class->delete();

        return response()->json([
            'success' => true,
            'message' => 'Class deleted successfully.',
        ], 200);
    }
}
