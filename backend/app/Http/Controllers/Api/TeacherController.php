<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTeacherRequest;
use App\Http\Requests\UpdateTeacherRequest;
use App\Models\Teacher;
use Illuminate\Http\JsonResponse;

class TeacherController extends Controller
{
    // Create Teacher
    public function store(StoreTeacherRequest $request): JsonResponse
    {
        $teacher = Teacher::create($request->validated());

        $teacher->load('department');

        return response()->json([
            'success' => true,
            'message' => 'Teacher created successfully.',
            'data' => $teacher,
        ], 201);
    }

    // Update Teacher
    public function update(UpdateTeacherRequest $request, Teacher $teacher): JsonResponse
    {
        $teacher->update($request->validated());

        $teacher->load('department');

        return response()->json([
            'success' => true,
            'message' => 'Teacher updated successfully.',
            'data' => $teacher,
        ], 200);
    }

    // Get All Teachers
    public function index(): JsonResponse
    {
        $teachers = Teacher::with('department')
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Teachers retrieved successfully.',
            'data' => $teachers,
        ], 200);
    }

    // Get Teacher By ID
    public function show(Teacher $teacher): JsonResponse
    {
        $teacher->load('department');

        return response()->json([
            'success' => true,
            'message' => 'Teacher retrieved successfully.',
            'data' => $teacher,
        ], 200);
    }

    // Delete Teacher
    public function destroy(Teacher $teacher): JsonResponse
    {
        $teacher->delete();

        return response()->json([
            'success' => true,
            'message' => 'Teacher deleted successfully.',
        ], 200);
    }
}
