<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Course;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Rule;

class CourseController extends Controller
{
    // 1. Get all courses
    public function index(): JsonResponse
    {
        $courses = Course::select(
            'id',
            'course_code',
            'name',
            'name_kh',
            'description',
            'major_id',
            'credit_hours',
            'lecture_hours',
            'lab_hours',
            'course_type',
            'is_active'
        )
            ->with('major:id,name,code')
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Courses retrieved successfully.',
            'data' => $courses,
        ], 200);
    }

    // 2. Create course
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'course_code' => 'required|string|max:30|unique:courses,course_code',

            'name' => 'required|string|max:150',

            'name_kh' => 'nullable|string|max:150',

            'description' => 'nullable|string',

            'major_id' => 'required|integer|exists:majors,id',

            'credit_hours' => 'sometimes|required|integer|min:0|max:255',

            'lecture_hours' => 'sometimes|required|integer|min:0|max:255',

            'lab_hours' => 'sometimes|required|integer|min:0|max:255',

            'course_type' => [
                'sometimes',
                'required',
                Rule::in(['core', 'elective', 'general']),
            ],

            'is_active' => 'sometimes|boolean',
        ]);

        $validated['credit_hours'] = $validated['credit_hours'] ?? 3;
        $validated['lecture_hours'] = $validated['lecture_hours'] ?? 0;
        $validated['lab_hours'] = $validated['lab_hours'] ?? 0;
        $validated['course_type'] = $validated['course_type'] ?? 'core';
        $validated['is_active'] = $validated['is_active'] ?? true;

        $course = Course::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Course created successfully.',
            'data' => $course->load('major:id,name,code'),
        ], 201);
    }

    // 3. Get course by ID
    public function show(Course $course): JsonResponse
    {
        $course->load('major:id,name,code');

        return response()->json([
            'success' => true,
            'message' => 'Course retrieved successfully.',
            'data' => $course,
        ], 200);
    }

    // 4. Update course
    public function update(
        Request $request,
        Course $course
    ): JsonResponse {
        $validated = $request->validate([
            'course_code' => [
                'sometimes',
                'required',
                'string',
                'max:30',
                Rule::unique('courses', 'course_code')->ignore($course->id),
            ],

            'name' => 'sometimes|required|string|max:150',

            'name_kh' => 'sometimes|nullable|string|max:150',

            'description' => 'sometimes|nullable|string',

            'major_id' => 'sometimes|required|integer|exists:majors,id',

            'credit_hours' => 'sometimes|required|integer|min:0|max:255',

            'lecture_hours' => 'sometimes|required|integer|min:0|max:255',

            'lab_hours' => 'sometimes|required|integer|min:0|max:255',

            'course_type' => [
                'sometimes',
                'required',
                Rule::in(['core', 'elective', 'general']),
            ],

            'is_active' => 'sometimes|required|boolean',
        ]);

        $course->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Course updated successfully.',
            'data' => $course->fresh()->load('major:id,name,code'),
        ], 200);
    }

    // 5. Delete course
    public function destroy(Course $course): JsonResponse
    {
        if ($course->courseOfferings()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete this course because it has related course offerings.',
            ], 409);
        }

        $course->delete();

        return response()->json([
            'success' => true,
            'message' => 'Course deleted successfully.',
        ], 200);
    }
}
