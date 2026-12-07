<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AttendanceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Attendance::with([
            'student.studentClass',
            'courseOffering.course',
            'courseOffering.teacher',
        ])->latest('attendance_date');

        if ($request->filled('course_offering_id')) {
            $query->where('course_offering_id', $request->integer('course_offering_id'));
        }

        if ($request->filled('attendance_date')) {
            $query->whereDate('attendance_date', $request->string('attendance_date'));
        }

        if ($request->filled('student_id')) {
            $query->where('student_id', $request->integer('student_id'));
        }

        return response()->json([
            'success' => true,
            'message' => 'Attendances retrieved successfully.',
            'data' => $query->get(),
        ], 200);
    }

    public function store(Request $request): JsonResponse
    {
        // Support bulk attendance submission for a class session
        if ($request->has('records')) {
            $validated = $request->validate([
                'course_offering_id' => 'required|integer|exists:course_offerings,id',
                'attendance_date' => 'required|date',
                'records' => 'required|array|min:1',
                'records.*.student_id' => 'required|integer|exists:students,id',
                'records.*.status' => ['required', Rule::in(['present', 'absent', 'late', 'excused'])],
                'records.*.remarks' => 'nullable|string|max:255',
            ]);

            $saved = [];
            foreach ($validated['records'] as $record) {
                $saved[] = Attendance::updateOrCreate(
                    [
                        'student_id' => $record['student_id'],
                        'course_offering_id' => $validated['course_offering_id'],
                        'attendance_date' => $validated['attendance_date'],
                    ],
                    [
                        'status' => $record['status'],
                        'remarks' => $record['remarks'] ?? null,
                    ]
                )->load(['student.studentClass', 'courseOffering.course']);
            }

            return response()->json([
                'success' => true,
                'message' => 'Attendance saved successfully.',
                'data' => $saved,
            ], 201);
        }

        $validated = $request->validate([
            'student_id' => 'required|integer|exists:students,id',
            'course_offering_id' => 'required|integer|exists:course_offerings,id',
            'attendance_date' => 'required|date',
            'status' => ['required', Rule::in(['present', 'absent', 'late', 'excused'])],
            'remarks' => 'nullable|string|max:255',
        ]);

        $attendance = Attendance::updateOrCreate(
            [
                'student_id' => $validated['student_id'],
                'course_offering_id' => $validated['course_offering_id'],
                'attendance_date' => $validated['attendance_date'],
            ],
            [
                'status' => $validated['status'],
                'remarks' => $validated['remarks'] ?? null,
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'Attendance recorded successfully.',
            'data' => $attendance->load(['student.studentClass', 'courseOffering.course']),
        ], 201);
    }

    public function update(Request $request, Attendance $attendance): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['sometimes', 'required', Rule::in(['present', 'absent', 'late', 'excused'])],
            'remarks' => 'sometimes|nullable|string|max:255',
        ]);

        $attendance->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Attendance updated successfully.',
            'data' => $attendance->fresh()->load(['student.studentClass', 'courseOffering.course']),
        ], 200);
    }

    public function destroy(Attendance $attendance): JsonResponse
    {
        $attendance->delete();

        return response()->json([
            'success' => true,
            'message' => 'Attendance deleted successfully.',
        ], 200);
    }
}
