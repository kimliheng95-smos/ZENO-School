<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ClassSchedule;
use App\Models\CourseOffering;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ClassScheduleController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = ClassSchedule::with([
            'courseOffering.course',
            'courseOffering.studentClass',
            'courseOffering.teacher',
            'courseOffering.semester',
        ])->orderByRaw("FIELD(day_of_week, 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')")
          ->orderBy('start_time');

        if ($request->filled('course_offering_id')) {
            $query->where('course_offering_id', $request->integer('course_offering_id'));
        }

        if ($request->filled('day_of_week')) {
            $query->where('day_of_week', $request->string('day_of_week'));
        }

        return response()->json([
            'success' => true,
            'message' => 'Class schedules retrieved successfully.',
            'data' => $query->get(),
        ], 200);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'course_offering_id' => 'required|integer|exists:course_offerings,id',
            'day_of_week' => [
                'required',
                Rule::in(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']),
            ],
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'room' => 'nullable|string|max:50',
            'notes' => 'nullable|string|max:255',
        ]);

        if ($conflict = $this->findScheduleConflict(
            (int) $validated['course_offering_id'],
            $validated['day_of_week'],
            $validated['start_time'],
            $validated['end_time'],
            $validated['room'] ?? null
        )) {
            return response()->json([
                'success' => false,
                'message' => $conflict,
            ], 422);
        }

        $schedule = ClassSchedule::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Class schedule created successfully.',
            'data' => $schedule->load([
                'courseOffering.course',
                'courseOffering.studentClass',
                'courseOffering.teacher',
                'courseOffering.semester',
            ]),
        ], 201);
    }

    public function show(ClassSchedule $classSchedule): JsonResponse
    {
        $classSchedule->load([
            'courseOffering.course',
            'courseOffering.studentClass',
            'courseOffering.teacher',
            'courseOffering.semester',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Class schedule retrieved successfully.',
            'data' => $classSchedule,
        ], 200);
    }

    public function update(Request $request, ClassSchedule $classSchedule): JsonResponse
    {
        $validated = $request->validate([
            'course_offering_id' => 'sometimes|required|integer|exists:course_offerings,id',
            'day_of_week' => [
                'sometimes',
                'required',
                Rule::in(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']),
            ],
            'start_time' => 'sometimes|required|date_format:H:i',
            'end_time' => 'sometimes|required|date_format:H:i|after:start_time',
            'room' => 'sometimes|nullable|string|max:50',
            'notes' => 'sometimes|nullable|string|max:255',
        ]);

        $offeringId = (int) ($validated['course_offering_id'] ?? $classSchedule->course_offering_id);
        $dayOfWeek = $validated['day_of_week'] ?? $classSchedule->day_of_week;
        $startTime = substr((string) ($validated['start_time'] ?? $classSchedule->start_time), 0, 5);
        $endTime = substr((string) ($validated['end_time'] ?? $classSchedule->end_time), 0, 5);
        $room = array_key_exists('room', $validated) ? $validated['room'] : $classSchedule->room;

        if ($endTime <= $startTime) {
            return response()->json([
                'success' => false,
                'message' => 'End time must be after start time.',
            ], 422);
        }

        if ($conflict = $this->findScheduleConflict(
            $offeringId,
            $dayOfWeek,
            $startTime,
            $endTime,
            $room,
            $classSchedule->id
        )) {
            return response()->json([
                'success' => false,
                'message' => $conflict,
            ], 422);
        }

        $classSchedule->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Class schedule updated successfully.',
            'data' => $classSchedule->fresh()->load([
                'courseOffering.course',
                'courseOffering.studentClass',
                'courseOffering.teacher',
                'courseOffering.semester',
            ]),
        ], 200);
    }

    public function destroy(ClassSchedule $classSchedule): JsonResponse
    {
        $classSchedule->delete();

        return response()->json([
            'success' => true,
            'message' => 'Class schedule deleted successfully.',
        ], 200);
    }

    private function findScheduleConflict(
        int $courseOfferingId,
        string $dayOfWeek,
        string $startTime,
        string $endTime,
        ?string $room = null,
        ?int $ignoreScheduleId = null
    ): ?string {
        $offering = CourseOffering::with(['teacher', 'studentClass', 'course'])->findOrFail($courseOfferingId);

        $overlappingBase = ClassSchedule::with(['courseOffering.course', 'courseOffering.teacher', 'courseOffering.studentClass'])
            ->where('day_of_week', $dayOfWeek)
            ->where('start_time', '<', $endTime)
            ->where('end_time', '>', $startTime);

        if ($ignoreScheduleId !== null) {
            $overlappingBase->where('id', '!=', $ignoreScheduleId);
        }

        $overlapping = $overlappingBase->get();

        foreach ($overlapping as $existing) {
            $existingOffering = $existing->courseOffering;
            if (!$existingOffering) {
                continue;
            }

            // 1. Same teacher cannot teach two classes at the same time
            if ($existingOffering->teacher_id === $offering->teacher_id) {
                $teacherName = $offering->teacher
                    ? trim($offering->teacher->first_name . ' ' . $offering->teacher->last_name)
                    : 'This teacher';
                $courseName = $existingOffering->course?->name ?? $existingOffering->offering_code;

                return "Teacher conflict: {$teacherName} is already scheduled for {$courseName} ({$existing->start_time} - {$existing->end_time}) on {$dayOfWeek}.";
            }

            // 2. Same class cannot attend two courses at the same time
            if ($existingOffering->class_id === $offering->class_id) {
                $className = $offering->studentClass?->name ?? 'This class';
                $courseName = $existingOffering->course?->name ?? $existingOffering->offering_code;

                return "Class conflict: {$className} already has {$courseName} ({$existing->start_time} - {$existing->end_time}) on {$dayOfWeek}.";
            }

            // 3. Same room cannot be double-booked at the same time
            if ($room && $existing->room && strcasecmp(trim($room), trim($existing->room)) === 0) {
                return "Room conflict: {$room} is already booked ({$existing->start_time} - {$existing->end_time}) on {$dayOfWeek}.";
            }
        }

        return null;
    }
}
