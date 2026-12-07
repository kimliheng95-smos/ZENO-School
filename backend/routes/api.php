<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\StudentController;
use App\Http\Controllers\Api\SemesterController;
use App\Http\Controllers\Api\UniversityClassController;
use App\Http\Controllers\Api\TeacherController;
use App\Http\Controllers\Api\DepartmentController;
use App\Http\Controllers\Api\CampusController;
use App\Http\Controllers\Api\MajorController;
use App\Http\Controllers\Api\AcademicYearController;
use App\Http\Controllers\Api\CourseController;
use App\Http\Controllers\Api\EnrollmentController;
use App\Http\Controllers\Api\CourseOfferingController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\SettingController;
use App\Http\Controllers\Api\AttendanceController;
use App\Http\Controllers\Api\ClassScheduleController;
use App\Http\Controllers\Api\ExamController;
use App\Http\Controllers\Api\FeeController;
use App\Http\Controllers\Api\AnnouncementController;

// Dashboard Overview
Route::get('/dashboard', [DashboardController::class, 'index']);

// System Settings
Route::get('/settings', [SettingController::class, 'index']);
Route::put('/settings', [SettingController::class, 'update']);

// Attendances
Route::get('/attendances', [AttendanceController::class, 'index']);
Route::post('/attendances', [AttendanceController::class, 'store']);
Route::put('/attendances/{attendance}', [AttendanceController::class, 'update']);
Route::delete('/attendances/{attendance}', [AttendanceController::class, 'destroy']);

// Class Schedules (Timetable)
Route::get('/schedules', [ClassScheduleController::class, 'index']);
Route::post('/schedules', [ClassScheduleController::class, 'store']);
Route::get('/schedules/{classSchedule}', [ClassScheduleController::class, 'show']);
Route::put('/schedules/{classSchedule}', [ClassScheduleController::class, 'update']);
Route::delete('/schedules/{classSchedule}', [ClassScheduleController::class, 'destroy']);

// Exams & Results
Route::get('/exams', [ExamController::class, 'index']);
Route::post('/exams', [ExamController::class, 'store']);
Route::get('/exams/{exam}', [ExamController::class, 'show']);
Route::put('/exams/{exam}', [ExamController::class, 'update']);
Route::delete('/exams/{exam}', [ExamController::class, 'destroy']);
Route::post('/exams/{exam}/results', [ExamController::class, 'saveResults']);

// Tuition Fees & Payments
Route::get('/fees', [FeeController::class, 'index']);
Route::post('/fees', [FeeController::class, 'store']);
Route::put('/fees/{studentFee}', [FeeController::class, 'update']);
Route::delete('/fees/{studentFee}', [FeeController::class, 'destroy']);
Route::post('/fees/{studentFee}/payments', [FeeController::class, 'recordPayment']);
Route::get('/fee-types', [FeeController::class, 'feeTypes']);
Route::post('/fee-types', [FeeController::class, 'storeFeeType']);

// Announcements
Route::get('/announcements', [AnnouncementController::class, 'index']);
Route::post('/announcements', [AnnouncementController::class, 'store']);
Route::get('/announcements/{announcement}', [AnnouncementController::class, 'show']);
Route::put('/announcements/{announcement}', [AnnouncementController::class, 'update']);
Route::delete('/announcements/{announcement}', [AnnouncementController::class, 'destroy']);

Route::post('/students', [StudentController::class, 'store']);
Route::put('/students/{student}', [StudentController::class, 'update']);
Route::patch('/students/{student}', [StudentController::class, 'update']);
Route::get('/students', [StudentController::class, 'index']);
Route::get('/students/{student}', [StudentController::class, 'show']);
Route::delete('/students/{student}', [StudentController::class, 'destroy']);
// Semester API
Route::get('/semesters', [SemesterController::class, 'index']);
Route::post('/semesters', [SemesterController::class, 'store']);
Route::get('/semesters/{semester}', [SemesterController::class, 'show']);
Route::put('/semesters/{semester}', [SemesterController::class, 'update']);
Route::patch('/semesters/{semester}', [SemesterController::class, 'update']);
Route::delete('/semesters/{semester}', [SemesterController::class, 'destroy']);
// University Class API
Route::get('/classes', [UniversityClassController::class, 'index']);
Route::post('/classes', [UniversityClassController::class, 'store']);
Route::get('/classes/{university_class}', [UniversityClassController::class, 'show']);
Route::put('/classes/{university_class}', [UniversityClassController::class, 'update']);
Route::patch('/classes/{university_class}', [UniversityClassController::class, 'update']);
Route::delete('/classes/{university_class}', [UniversityClassController::class, 'destroy']);
// Teacher API
Route::get('/teachers', [TeacherController::class, 'index']);
Route::post('/teachers', [TeacherController::class, 'store']);
Route::get('/teachers/{teacher}', [TeacherController::class, 'show']);
Route::put('/teachers/{teacher}', [TeacherController::class, 'update']);
Route::patch('/teachers/{teacher}', [TeacherController::class, 'update']);
Route::delete('/teachers/{teacher}', [TeacherController::class, 'destroy']);
// Department API
Route::get('/departments', [DepartmentController::class, 'index']);
Route::post('/departments', [DepartmentController::class, 'store']);
Route::get('/departments/{department}', [DepartmentController::class, 'show']);
Route::put('/departments/{department}', [DepartmentController::class, 'update']);
Route::patch('/departments/{department}', [DepartmentController::class, 'update']);
Route::delete('/departments/{department}', [DepartmentController::class, 'destroy']);
// Campus API
Route::get('/campuses', [CampusController::class, 'index']);
Route::post('/campuses', [CampusController::class, 'store']);
Route::get('/campuses/{campus}', [CampusController::class, 'show']);
Route::put('/campuses/{campus}', [CampusController::class, 'update']);
Route::patch('/campuses/{campus}', [CampusController::class, 'update']);
Route::delete('/campuses/{campus}', [CampusController::class, 'destroy']);
// Major API
Route::get('/majors', [MajorController::class, 'index']);
Route::post('/majors', [MajorController::class, 'store']);
Route::get('/majors/{major}', [MajorController::class, 'show']);
Route::put('/majors/{major}', [MajorController::class, 'update']);
Route::patch('/majors/{major}', [MajorController::class, 'update']);
Route::delete('/majors/{major}', [MajorController::class, 'destroy']);
// Academic Year API
Route::get('/academic-years', [AcademicYearController::class, 'index']);
Route::post('/academic-years', [AcademicYearController::class, 'store']);
Route::get('/academic-years/{academic_year}', [AcademicYearController::class, 'show']);
Route::put('/academic-years/{academic_year}', [AcademicYearController::class, 'update']);
Route::patch('/academic-years/{academic_year}', [AcademicYearController::class, 'update']);
Route::delete('/academic-years/{academic_year}', [AcademicYearController::class, 'destroy']);
// Courses CRUD
Route::get('/courses', [CourseController::class, 'index']);
Route::post('/courses', [CourseController::class, 'store']);
Route::get('/courses/{course}', [CourseController::class, 'show']);
Route::put('/courses/{course}', [CourseController::class, 'update']);
Route::patch('/courses/{course}', [CourseController::class, 'update']);
Route::delete('/courses/{course}', [CourseController::class, 'destroy']);
// Enrollment Management
Route::get('/enrollments', [EnrollmentController::class, 'index']);
Route::post('/enrollments', [EnrollmentController::class, 'store']);
Route::get('/enrollments/{enrollment}', [EnrollmentController::class, 'show']);
Route::put('/enrollments/{enrollment}', [EnrollmentController::class, 'update']);
Route::patch('/enrollments/{enrollment}', [EnrollmentController::class, 'update']);
Route::delete('/enrollments/{enrollment}', [EnrollmentController::class, 'destroy']);
// Course Offerings
Route::get('/course-offerings', [CourseOfferingController::class, 'index']);
Route::post('/course-offerings', [CourseOfferingController::class, 'store']);
Route::get('/course-offerings/{courseOffering}', [CourseOfferingController::class, 'show']);
Route::put('/course-offerings/{courseOffering}', [CourseOfferingController::class, 'update']);
Route::patch('/course-offerings/{courseOffering}', [CourseOfferingController::class, 'update']);
Route::delete('/course-offerings/{courseOffering}', [CourseOfferingController::class, 'destroy']);