<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CourseOffering;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Rule;

class CourseOfferingController extends Controller
{
    // 1. Get all course offerings
    public function index(): JsonResponse
    {
        $offerings = CourseOffering::with([
            'course',
            'studentClass',
            'teacher',
            'semester',
        ])
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Course offerings retrieved successfully.',
            'data' => $offerings,
        ], 200);
    }

    // 2. Create course offering
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'course_id' => 'required|integer|exists:courses,id',
            'class_id' => 'required|integer|exists:classes,id',
            'teacher_id' => 'required|integer|exists:teachers,id',
            'semester_id' => 'required|integer|exists:semesters,id',

            'offering_code' => 'required|string|max:30|unique:course_offerings,offering_code',
            'section_name' => 'sometimes|required|string|max:50',
            'capacity' => 'sometimes|required|integer|min:1',
            'room' => 'nullable|string|max:50',

            'status' => [
                'sometimes',
                'required',
                Rule::in(['scheduled', 'ongoing', 'completed', 'cancelled']),
            ],
        ]);

        $offering = CourseOffering::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Course offering created successfully.',
            'data' => $offering->load([
                'course',
                'studentClass',
                'teacher',
                'semester',
            ]),
        ], 201);
    }

    // 3. Get course offering by ID
    public function show(CourseOffering $courseOffering): JsonResponse
    {
        $courseOffering->load([
            'course',
            'studentClass',
            'teacher',
            'semester',
            'enrollments',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Course offering retrieved successfully.',
            'data' => $courseOffering,
        ], 200);
    }

    // 4. Update course offering
    public function update(
        Request $request,
        CourseOffering $courseOffering
    ): JsonResponse {
        $validated = $request->validate([
            'course_id' => 'sometimes|required|integer|exists:courses,id',
            'class_id' => 'sometimes|required|integer|exists:classes,id',
            'teacher_id' => 'sometimes|required|integer|exists:teachers,id',
            'semester_id' => 'sometimes|required|integer|exists:semesters,id',

            'offering_code' => [
                'sometimes',
                'required',
                'string',
                'max:30',
                Rule::unique('course_offerings', 'offering_code')
                    ->ignore($courseOffering->id),
            ],

            'section_name' => 'sometimes|required|string|max:50',
            'capacity' => 'sometimes|required|integer|min:1',
            'room' => 'sometimes|nullable|string|max:50',

            'status' => [
                'sometimes',
                'required',
                Rule::in(['scheduled', 'ongoing', 'completed', 'cancelled']),
            ],
        ]);

        // Prevent capacity from becoming lower than current enrollments
        if (isset($validated['capacity'])) {
            $currentEnrollments = $courseOffering->enrollments()
                ->where('status', 'enrolled')
                ->count();

            if ($validated['capacity'] < $currentEnrollments) {
                return response()->json([
                    'success' => false,
                    'message' => 'Capacity cannot be lower than the current enrolled students.',
                ], 422);
            }
        }

        $courseOffering->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Course offering updated successfully.',
            'data' => $courseOffering->fresh()->load([
                'course',
                'studentClass',
                'teacher',
                'semester',
            ]),
        ], 200);
    }

    // 5. Delete course offering
    public function destroy(CourseOffering $courseOffering): JsonResponse
    {
        $hasRelatedRecords =
            $courseOffering->enrollments()->exists() ||
            $courseOffering->attendances()->exists() ||
            $courseOffering->schedules()->exists() ||
            $courseOffering->exams()->exists();

        if ($hasRelatedRecords) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete this course offering because it has related records.',
            ], 409);
        }

        $courseOffering->delete();

        return response()->json([
            'success' => true,
            'message' => 'Course offering deleted successfully.',
        ], 200);
    }
}
