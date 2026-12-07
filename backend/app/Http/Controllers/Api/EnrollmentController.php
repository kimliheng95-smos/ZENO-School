<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Enrollment;
use App\Models\CourseOffering;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Rule;

class EnrollmentController extends Controller
{
    // 1. Get all enrollments
    public function index(): JsonResponse
    {
        $enrollments = Enrollment::with([
            'student.studentClass',
            'courseOffering.course',
            'courseOffering.studentClass',
            'courseOffering.teacher',
            'courseOffering.semester',
        ])
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Enrollments retrieved successfully.',
            'data' => $enrollments,
        ], 200);
    }

    // 2. Create enrollment
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'student_id' => 'required|integer|exists:students,id',

            'course_offering_id' => 'required|integer|exists:course_offerings,id',

            'enrollment_date' => 'required|date',

            'status' => [
                'sometimes',
                'required',
                Rule::in(['enrolled', 'dropped', 'completed', 'failed']),
            ],

            'midterm_score' => 'nullable|numeric|min:0|max:100',

            'final_score' => 'nullable|numeric|min:0|max:100',

            'total_score' => 'nullable|numeric|min:0|max:100',

            'letter_grade' => 'nullable|string|max:2',

            'grade_point' => 'nullable|numeric|min:0|max:4',

            'remarks' => 'nullable|string',
        ]);

        // Prevent duplicate enrollment
        $exists = Enrollment::where('student_id', $validated['student_id'])
            ->where('course_offering_id', $validated['course_offering_id'])
            ->exists();

        if ($exists) {
            return response()->json([
                'success' => false,
                'message' => 'This student is already enrolled in this course offering.',
            ], 409);
        }

        // Check course offering capacity
        $offering = CourseOffering::findOrFail(
            $validated['course_offering_id']
        );

        if ($offering->status === 'cancelled' || $offering->status === 'completed') {
            return response()->json([
                'success' => false,
                'message' => 'Cannot enroll in a cancelled or completed course offering.',
            ], 422);
        }

        $currentEnrollments = Enrollment::where(
            'course_offering_id',
            $offering->id
        )
            ->where('status', 'enrolled')
            ->count();

        if ($currentEnrollments >= $offering->capacity) {
            return response()->json([
                'success' => false,
                'message' => 'This course offering has reached its capacity.',
            ], 409);
        }

        $validated['status'] = $validated['status'] ?? 'enrolled';

        $enrollment = Enrollment::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Enrollment created successfully.',
            'data' => $enrollment->load([
                'student.studentClass',
                'courseOffering.course',
                'courseOffering.studentClass',
                'courseOffering.teacher',
                'courseOffering.semester',
            ]),
        ], 201);
    }

    // 3. Get enrollment by ID
    public function show(Enrollment $enrollment): JsonResponse
    {
        $enrollment->load([
            'student.studentClass',
            'courseOffering.course',
            'courseOffering.studentClass',
            'courseOffering.teacher',
            'courseOffering.semester',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Enrollment retrieved successfully.',
            'data' => $enrollment,
        ], 200);
    }

    // 4. Update enrollment
    public function update(
        Request $request,
        Enrollment $enrollment
    ): JsonResponse {
        $validated = $request->validate([
            'student_id' => 'sometimes|required|integer|exists:students,id',

            'course_offering_id' => 'sometimes|required|integer|exists:course_offerings,id',

            'enrollment_date' => 'sometimes|required|date',

            'status' => [
                'sometimes',
                'required',
                Rule::in(['enrolled', 'dropped', 'completed', 'failed']),
            ],

            'midterm_score' => 'sometimes|nullable|numeric|min:0|max:100',

            'final_score' => 'sometimes|nullable|numeric|min:0|max:100',

            'total_score' => 'sometimes|nullable|numeric|min:0|max:100',

            'letter_grade' => 'sometimes|nullable|string|max:2',

            'grade_point' => 'sometimes|nullable|numeric|min:0|max:4',

            'remarks' => 'sometimes|nullable|string',
        ]);

        $studentId = $validated['student_id'] ?? $enrollment->student_id;

        $offeringId = $validated['course_offering_id']
            ?? $enrollment->course_offering_id;

        // Prevent duplicate enrollment
        $exists = Enrollment::where('student_id', $studentId)
            ->where('course_offering_id', $offeringId)
            ->where('id', '!=', $enrollment->id)
            ->exists();

        if ($exists) {
            return response()->json([
                'success' => false,
                'message' => 'This student is already enrolled in this course offering.',
            ], 409);
        }

        // Check capacity if moving to another offering
        $offering = CourseOffering::findOrFail($offeringId);

        if (
            $offeringId != $enrollment->course_offering_id ||
            ($validated['status'] ?? $enrollment->status) === 'enrolled'
        ) {
            if ($offering->status === 'cancelled' || $offering->status === 'completed') {
                return response()->json([
                    'success' => false,
                    'message' => 'Cannot enroll in a cancelled or completed course offering.',
                ], 422);
            }

            $currentEnrollments = Enrollment::where(
                'course_offering_id',
                $offering->id
            )
                ->where('status', 'enrolled')
                ->where('id', '!=', $enrollment->id)
                ->count();

            $newStatus = $validated['status'] ?? $enrollment->status;

            if (
                $newStatus === 'enrolled' &&
                $currentEnrollments >= $offering->capacity
            ) {
                return response()->json([
                    'success' => false,
                    'message' => 'This course offering has reached its capacity.',
                ], 409);
            }
        }

        $enrollment->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Enrollment updated successfully.',
            'data' => $enrollment->fresh()->load([
                'student.studentClass',
                'courseOffering.course',
                'courseOffering.studentClass',
                'courseOffering.teacher',
                'courseOffering.semester',
            ]),
        ], 200);
    }

    // 5. Delete enrollment
    public function destroy(Enrollment $enrollment): JsonResponse
    {
        $enrollment->delete();

        return response()->json([
            'success' => true,
            'message' => 'Enrollment deleted successfully.',
        ], 200);
    }
}
