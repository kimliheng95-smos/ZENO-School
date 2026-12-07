<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Department;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Rule;

class DepartmentController extends Controller
{
    // 1. Get all departments
    public function index(): JsonResponse
    {
        $departments = Department::select(
            'id',
            'campus_id',
            'name',
            'code',
            'description',
            'email',
            'phone',
            'is_active'
        )
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Departments retrieved successfully.',
            'data' => $departments,
        ], 200);
    }

    // 2. Create department
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'campus_id' => 'required|integer|exists:campuses,id',
            'name' => 'required|string|max:150',
            'code' => 'required|string|max:30|unique:departments,code',
            'description' => 'nullable|string',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:20',
            'is_active' => 'sometimes|boolean',
        ]);

        $validated['is_active'] = $validated['is_active'] ?? true;

        $department = Department::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Department created successfully.',
            'data' => $department,
        ], 201);
    }

    // 3. Get department by ID
    public function show(Department $department): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Department retrieved successfully.',
            'data' => $department,
        ], 200);
    }

    // 4. Update department
    public function update(
        Request $request,
        Department $department
    ): JsonResponse {
        $validated = $request->validate([
            'campus_id' => 'sometimes|required|integer|exists:campuses,id',
            'name' => 'sometimes|required|string|max:150',
            'code' => [
                'sometimes',
                'required',
                'string',
                'max:30',
                Rule::unique('departments', 'code')->ignore($department->id),
            ],
            'description' => 'sometimes|nullable|string',
            'email' => 'sometimes|nullable|email|max:255',
            'phone' => 'sometimes|nullable|string|max:20',
            'is_active' => 'sometimes|boolean',
        ]);

        $department->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Department updated successfully.',
            'data' => $department->fresh()->load('campus:id,name,code'),
        ], 200);
    }

    // 5. Delete department
    public function destroy(Department $department): JsonResponse
    {
        if (
            $department->majors()->exists() ||
            $department->teachers()->exists() ||
            $department->staff()->exists()
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete department because it has related records.',
            ], 409);
        }

        $department->delete();

        return response()->json([
            'success' => true,
            'message' => 'Department deleted successfully.',
        ], 200);
    }
}
