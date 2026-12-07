<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Exam;
use App\Models\ExamResult;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ExamController extends Controller
{
    public function index(): JsonResponse
    {
        $exams = Exam::with([
            'courseOffering.course',
            'courseOffering.studentClass',
            'courseOffering.teacher',
            'courseOffering.semester',
        ])
            ->withCount('examResults')
            ->latest('exam_date')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Exams retrieved successfully.',
            'data' => $exams,
        ], 200);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'course_offering_id' => 'required|integer|exists:course_offerings,id',
            'name' => 'required|string|max:100',
            'exam_type' => ['required', Rule::in(['quiz', 'assignment', 'midterm', 'final', 'practical'])],
            'exam_date' => 'required|date',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'max_score' => 'sometimes|required|numeric|min:1|max:1000',
            'room' => 'nullable|string|max:50',
            'instructions' => 'nullable|string',
            'status' => ['sometimes', 'required', Rule::in(['scheduled', 'ongoing', 'completed', 'cancelled'])],
        ]);

        $exam = Exam::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Exam created successfully.',
            'data' => $exam->load([
                'courseOffering.course',
                'courseOffering.studentClass',
                'courseOffering.teacher',
            ]),
        ], 201);
    }

    public function show(Exam $exam): JsonResponse
    {
        $exam->load([
            'courseOffering.course',
            'courseOffering.studentClass',
            'courseOffering.teacher',
            'courseOffering.enrollments.student',
            'examResults.student',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Exam retrieved successfully.',
            'data' => $exam,
        ], 200);
    }

    public function update(Request $request, Exam $exam): JsonResponse
    {
        $validated = $request->validate([
            'course_offering_id' => 'sometimes|required|integer|exists:course_offerings,id',
            'name' => 'sometimes|required|string|max:100',
            'exam_type' => ['sometimes', 'required', Rule::in(['quiz', 'assignment', 'midterm', 'final', 'practical'])],
            'exam_date' => 'sometimes|required|date',
            'start_time' => 'sometimes|required|date_format:H:i',
            'end_time' => 'sometimes|required|date_format:H:i|after:start_time',
            'max_score' => 'sometimes|required|numeric|min:1|max:1000',
            'room' => 'sometimes|nullable|string|max:50',
            'instructions' => 'sometimes|nullable|string',
            'status' => ['sometimes', 'required', Rule::in(['scheduled', 'ongoing', 'completed', 'cancelled'])],
        ]);

        $exam->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Exam updated successfully.',
            'data' => $exam->fresh()->load([
                'courseOffering.course',
                'courseOffering.studentClass',
                'courseOffering.teacher',
            ]),
        ], 200);
    }

    public function destroy(Exam $exam): JsonResponse
    {
        if ($exam->examResults()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot delete this exam because it already has recorded results.',
            ], 409);
        }

        $exam->delete();

        return response()->json([
            'success' => true,
            'message' => 'Exam deleted successfully.',
        ], 200);
    }

    public function saveResults(Request $request, Exam $exam): JsonResponse
    {
        $validated = $request->validate([
            'results' => 'required|array|min:1',
            'results.*.student_id' => 'required|integer|exists:students,id',
            'results.*.score' => 'required|numeric|min:0|max:' . $exam->max_score,
            'results.*.remarks' => 'nullable|string|max:255',
        ]);

        $saved = [];
        foreach ($validated['results'] as $item) {
            $saved[] = ExamResult::updateOrCreate(
                [
                    'exam_id' => $exam->id,
                    'student_id' => $item['student_id'],
                ],
                [
                    'score' => $item['score'],
                    'remarks' => $item['remarks'] ?? null,
                    'graded_at' => now(),
                ]
            )->load('student');
        }

        return response()->json([
            'success' => true,
            'message' => 'Exam results saved successfully.',
            'data' => $saved,
        ], 200);
    }
}
