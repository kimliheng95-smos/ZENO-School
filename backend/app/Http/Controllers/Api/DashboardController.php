<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AcademicYear;
use App\Models\Announcement;
use App\Models\Attendance;
use App\Models\Campus;
use App\Models\Course;
use App\Models\CourseOffering;
use App\Models\Department;
use App\Models\Enrollment;
use App\Models\Exam;
use App\Models\Major;
use App\Models\Payment;
use App\Models\Semester;
use App\Models\Student;
use App\Models\StudentFee;
use App\Models\Teacher;
use App\Models\UniversityClass;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $stats = [
            'students' => Student::count(),
            'teachers' => Teacher::count(),
            'courses' => Course::count(),
            'classes' => UniversityClass::count(),
            'departments' => Department::count(),
            'majors' => Major::count(),
            'enrollments' => Enrollment::count(),
            'course_offerings' => CourseOffering::count(),
        ];

        $currentAcademicYear = AcademicYear::where('is_current', true)->first()
            ?? AcademicYear::where('is_active', true)->latest()->first();

        $currentSemester = Semester::where('is_current', true)->first()
            ?? Semester::where('is_active', true)->latest()->first();

        $mainCampus = Campus::where('is_active', true)->orderBy('id')->first()
            ?? Campus::orderBy('id')->first();

        // Enrollment breakdown by major for chart
        $enrollmentByMajor = Major::withCount('classes')
            ->get()
            ->map(function (Major $major) {
                $studentCount = Student::whereHas('studentClass', function ($q) use ($major) {
                    $q->where('major_id', $major->id);
                })->count();

                return [
                    'name' => $major->code ?: $major->name,
                    'students' => $studentCount,
                    'classes' => $major->classes_count,
                ];
            })
            ->values();

        // Attendance summary
        $attendanceSummary = [
            'present' => Attendance::where('status', 'present')->count(),
            'absent' => Attendance::where('status', 'absent')->count(),
            'late' => Attendance::where('status', 'late')->count(),
            'excused' => Attendance::where('status', 'excused')->count(),
        ];

        // Fee summary
        $feeSummary = [
            'total_billed' => (float) StudentFee::sum('amount'),
            'total_collected' => (float) Payment::where('status', 'completed')->sum('amount'),
            'pending_count' => StudentFee::whereIn('status', ['pending', 'partially_paid', 'overdue'])->count(),
        ];

        // Upcoming exams
        $upcomingExams = Exam::with('courseOffering.course')
            ->whereIn('status', ['scheduled', 'ongoing'])
            ->orderBy('exam_date')
            ->take(4)
            ->get();

        // Pinned/recent announcements
        $announcements = Announcement::where('is_published', true)
            ->orderByDesc('is_pinned')
            ->latest('published_at')
            ->take(3)
            ->get();

        $activities = collect();

        Student::latest()->take(3)->get()->each(function (Student $student) use ($activities) {
            $activities->push([
                'id' => 'student-' . $student->id,
                'type' => 'student',
                'title' => 'New student registered: ' . trim($student->first_name . ' ' . $student->last_name),
                'subtitle' => $student->student_code,
                'created_at' => $student->created_at?->toIso8601String(),
            ]);
        });

        Teacher::latest()->take(3)->get()->each(function (Teacher $teacher) use ($activities) {
            $activities->push([
                'id' => 'teacher-' . $teacher->id,
                'type' => 'teacher',
                'title' => 'Teacher added: ' . trim($teacher->first_name . ' ' . $teacher->last_name),
                'subtitle' => $teacher->teacher_code,
                'created_at' => $teacher->created_at?->toIso8601String(),
            ]);
        });

        Course::latest()->take(3)->get()->each(function (Course $course) use ($activities) {
            $activities->push([
                'id' => 'course-' . $course->id,
                'type' => 'course',
                'title' => 'Course created: ' . $course->name,
                'subtitle' => $course->course_code,
                'created_at' => $course->created_at?->toIso8601String(),
            ]);
        });

        Enrollment::with(['student', 'courseOffering.course'])->latest()->take(3)->get()->each(function (Enrollment $enrollment) use ($activities) {
            $studentName = $enrollment->student
                ? trim($enrollment->student->first_name . ' ' . $enrollment->student->last_name)
                : 'Student #' . $enrollment->student_id;
            $courseName = $enrollment->courseOffering?->course?->name ?? 'Course';

            $activities->push([
                'id' => 'enrollment-' . $enrollment->id,
                'type' => 'enrollment',
                'title' => $studentName . ' enrolled in ' . $courseName,
                'subtitle' => ucfirst($enrollment->status),
                'created_at' => $enrollment->created_at?->toIso8601String(),
            ]);
        });

        $recentActivities = $activities
            ->sortByDesc('created_at')
            ->values()
            ->take(6);

        return response()->json([
            'success' => true,
            'message' => 'Dashboard data retrieved successfully.',
            'data' => [
                'stats' => $stats,
                'academic_info' => [
                    'academic_year' => $currentAcademicYear?->name ?? 'Not configured',
                    'semester' => $currentSemester?->name ?? 'Not configured',
                    'campus' => $mainCampus?->name ?? 'Main Campus',
                ],
                'enrollment_by_major' => $enrollmentByMajor,
                'attendance_summary' => $attendanceSummary,
                'fee_summary' => $feeSummary,
                'upcoming_exams' => $upcomingExams,
                'announcements' => $announcements,
                'recent_activities' => $recentActivities,
            ],
        ], 200);
    }
}
