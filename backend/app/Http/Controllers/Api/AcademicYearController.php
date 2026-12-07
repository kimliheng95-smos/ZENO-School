<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreAcademicYearRequest;
use App\Http\Requests\UpdateAcademicYearRequest;
use App\Models\AcademicYear;
use Illuminate\Http\JsonResponse;

class AcademicYearController extends Controller
{
    // Get all academic years
    public function index(): JsonResponse
    {
        $academicYears = AcademicYear::with('semesters')
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Academic years retrieved successfully.',
            'data' => $academicYears,
        ], 200);
    }

    // Create academic year
    public function store(StoreAcademicYearRequest $request): JsonResponse
    {
        $academicYear = AcademicYear::create($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Academic year created successfully.',
            'data' => $academicYear,
        ], 201);
    }

    // Get one academic year
    public function show(AcademicYear $academic_year): JsonResponse
    {
        $academic_year->load('semesters');

        return response()->json([
            'success' => true,
            'message' => 'Academic year retrieved successfully.',
            'data' => $academic_year,
        ], 200);
    }

    // Update academic year
    public function update(
        UpdateAcademicYearRequest $request,
        AcademicYear $academic_year
    ): JsonResponse {
        $academic_year->update($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Academic year updated successfully.',
            'data' => $academic_year->fresh()->load('semesters'),
        ], 200);
    }

    // Delete academic year
    public function destroy(AcademicYear $academic_year): JsonResponse
    {
        if (
            $academic_year->semesters()->exists() ||
            $academic_year->classes()->exists()
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete this academic year because it has semesters or classes.',
            ], 409);
        }

        $academic_year->delete();

        return response()->json([
            'success' => true,
            'message' => 'Academic year deleted successfully.',
        ], 200);
    }
}