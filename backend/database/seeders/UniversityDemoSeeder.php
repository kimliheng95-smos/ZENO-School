<?php

namespace Database\Seeders;

use App\Models\AcademicYear;
use App\Models\Announcement;
use App\Models\Attendance;
use App\Models\Campus;
use App\Models\ClassSchedule;
use App\Models\Course;
use App\Models\CourseOffering;
use App\Models\Department;
use App\Models\Enrollment;
use App\Models\Exam;
use App\Models\ExamResult;
use App\Models\FeeType;
use App\Models\Major;
use App\Models\Payment;
use App\Models\Semester;
use App\Models\Setting;
use App\Models\Student;
use App\Models\StudentFee;
use App\Models\Teacher;
use App\Models\UniversityClass;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UniversityDemoSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Campuses
        $mainCampus = Campus::firstOrCreate(
            ['code' => 'MAIN'],
            [
                'name' => 'Main Campus',
                'address' => 'Russian Federation Blvd, Phnom Penh',
                'phone' => '+855 23 880 612',
                'email' => 'main@university.edu.kh',
                'is_active' => true,
            ]
        );

        $tkCampus = Campus::firstOrCreate(
            ['code' => 'TK'],
            [
                'name' => 'Toul Kork Campus',
                'address' => 'Street 315, Toul Kork, Phnom Penh',
                'phone' => '+855 23 880 999',
                'email' => 'tk@university.edu.kh',
                'is_active' => true,
            ]
        );

        // 2. Departments
        $deptIT = Department::firstOrCreate(
            ['code' => 'IT'],
            [
                'campus_id' => $mainCampus->id,
                'name' => 'Information Technology',
                'description' => 'Faculty of Computing, Software Engineering, and Information Systems',
                'email' => 'it@university.edu.kh',
                'phone' => '+855 23 881 101',
                'is_active' => true,
            ]
        );

        $deptBiz = Department::firstOrCreate(
            ['code' => 'BIZ'],
            [
                'campus_id' => $mainCampus->id,
                'name' => 'Business Administration',
                'description' => 'Accounting, Finance, and Management programs',
                'email' => 'business@university.edu.kh',
                'phone' => '+855 23 881 102',
                'is_active' => true,
            ]
        );

        $deptDesign = Department::firstOrCreate(
            ['code' => 'DES'],
            [
                'campus_id' => $tkCampus->id,
                'name' => 'Design & Multimedia',
                'description' => 'Graphic Design, UI/UX, and Digital Media',
                'email' => 'design@university.edu.kh',
                'phone' => '+855 23 881 103',
                'is_active' => true,
            ]
        );

        $deptLang = Department::firstOrCreate(
            ['code' => 'LANG'],
            [
                'campus_id' => $tkCampus->id,
                'name' => 'Foreign Languages',
                'description' => 'English for Business and Academic Communication',
                'email' => 'languages@university.edu.kh',
                'phone' => '+855 23 881 104',
                'is_active' => true,
            ]
        );

        // 3. Majors
        $majors = [
            Major::firstOrCreate(['code' => 'SE'], [
                'department_id' => $deptIT->id,
                'name' => 'Software Engineering',
                'description' => 'Full-stack software architecture and engineering',
                'duration_years' => 4,
                'is_active' => true,
            ]),
            Major::firstOrCreate(['code' => 'MIS'], [
                'department_id' => $deptIT->id,
                'name' => 'Management Information Systems',
                'description' => 'Enterprise systems, databases, and IT management',
                'duration_years' => 4,
                'is_active' => true,
            ]),
            Major::firstOrCreate(['code' => 'NCS'], [
                'department_id' => $deptIT->id,
                'name' => 'Network & Cyber Security',
                'description' => 'Computer networks, cloud infrastructure, and security',
                'duration_years' => 4,
                'is_active' => true,
            ]),
            Major::firstOrCreate(['code' => 'ACC'], [
                'department_id' => $deptBiz->id,
                'name' => 'Accounting & Finance',
                'description' => 'Corporate accounting, auditing, and financial analysis',
                'duration_years' => 4,
                'is_active' => true,
            ]),
            Major::firstOrCreate(['code' => 'GD'], [
                'department_id' => $deptDesign->id,
                'name' => 'Graphic Design & UI/UX',
                'description' => 'Visual communication, branding, and product design',
                'duration_years' => 4,
                'is_active' => true,
            ]),
            Major::firstOrCreate(['code' => 'ENG'], [
                'department_id' => $deptLang->id,
                'name' => 'English for Business',
                'description' => 'Business communication and translation',
                'duration_years' => 4,
                'is_active' => true,
            ]),
        ];

        // 4. Academic Years & Semesters
        $ayPrev = AcademicYear::firstOrCreate(
            ['name' => '2025-2026'],
            [
                'start_date' => '2025-10-01',
                'end_date' => '2026-07-31',
                'is_current' => false,
                'is_active' => true,
            ]
        );

        $ayCurrent = AcademicYear::firstOrCreate(
            ['name' => '2026-2027'],
            [
                'start_date' => '2026-10-01',
                'end_date' => '2027-07-31',
                'is_current' => true,
                'is_active' => true,
            ]
        );

        $sem1 = Semester::firstOrCreate(
            ['academic_year_id' => $ayCurrent->id, 'semester_number' => 1],
            [
                'name' => 'Semester 1',
                'start_date' => '2026-10-01',
                'end_date' => '2027-02-15',
                'is_current' => true,
                'is_active' => true,
            ]
        );

        Semester::firstOrCreate(
            ['academic_year_id' => $ayCurrent->id, 'semester_number' => 2],
            [
                'name' => 'Semester 2',
                'start_date' => '2027-03-01',
                'end_date' => '2027-07-15',
                'is_current' => false,
                'is_active' => true,
            ]
        );

        Semester::firstOrCreate(
            ['academic_year_id' => $ayPrev->id, 'semester_number' => 2],
            [
                'name' => 'Semester 2 (2025-2026)',
                'start_date' => '2026-03-01',
                'end_date' => '2026-07-15',
                'is_current' => false,
                'is_active' => false,
            ]
        );

        // 5. Classes
        $classDefs = [
            ['code' => 'SE-Y1A', 'name' => 'Software Engineering Y1 - A', 'major' => $majors[0], 'year' => 1, 'room' => 'Room 201'],
            ['code' => 'SE-Y2A', 'name' => 'Software Engineering Y2 - A', 'major' => $majors[0], 'year' => 2, 'room' => 'Room 202'],
            ['code' => 'MIS-Y1A', 'name' => 'MIS Year 1 - A', 'major' => $majors[1], 'year' => 1, 'room' => 'Room 301'],
            ['code' => 'MIS-Y2A', 'name' => 'MIS Year 2 - A', 'major' => $majors[1], 'year' => 2, 'room' => 'Room 302'],
            ['code' => 'NCS-Y1A', 'name' => 'Network Security Y1 - A', 'major' => $majors[2], 'year' => 1, 'room' => 'Lab 101'],
            ['code' => 'ACC-Y1A', 'name' => 'Accounting Y1 - A', 'major' => $majors[3], 'year' => 1, 'room' => 'Room 401'],
            ['code' => 'GD-Y1A', 'name' => 'Graphic Design Y1 - A', 'major' => $majors[4], 'year' => 1, 'room' => 'Studio 1'],
            ['code' => 'ENG-Y1A', 'name' => 'Business English Y1 - A', 'major' => $majors[5], 'year' => 1, 'room' => 'Room 105'],
        ];

        $classes = [];
        foreach ($classDefs as $def) {
            $classes[] = UniversityClass::firstOrCreate(
                ['code' => $def['code']],
                [
                    'major_id' => $def['major']->id,
                    'academic_year_id' => $ayCurrent->id,
                    'semester_id' => $sem1->id,
                    'name' => $def['name'],
                    'year_level' => $def['year'],
                    'capacity' => 40,
                    'room' => $def['room'],
                    'schedule' => 'Morning (07:30 - 11:30)',
                    'is_active' => true,
                ]
            );
        }

        // 6. Teachers
        $teacherDefs = [
            ['code' => 'TCH-0101', 'first' => 'Sokha', 'last' => 'Meas', 'gender' => 'male', 'dept' => $deptIT, 'email' => 'sokha.meas@university.edu.kh'],
            ['code' => 'TCH-0102', 'first' => 'Dara', 'last' => 'Chhim', 'gender' => 'male', 'dept' => $deptIT, 'email' => 'dara.chhim@university.edu.kh'],
            ['code' => 'TCH-0103', 'first' => 'Sreyneang', 'last' => 'Keo', 'gender' => 'female', 'dept' => $deptIT, 'email' => 'sreyneang.keo@university.edu.kh'],
            ['code' => 'TCH-0104', 'first' => 'Vannak', 'last' => 'Hem', 'gender' => 'male', 'dept' => $deptIT, 'email' => 'vannak.hem@university.edu.kh'],
            ['code' => 'TCH-0105', 'first' => 'Bopha', 'last' => 'Nhem', 'gender' => 'female', 'dept' => $deptBiz, 'email' => 'bopha.nhem@university.edu.kh'],
            ['code' => 'TCH-0106', 'first' => 'Rithy', 'last' => 'Phan', 'gender' => 'male', 'dept' => $deptBiz, 'email' => 'rithy.phan@university.edu.kh'],
            ['code' => 'TCH-0107', 'first' => 'Maly', 'last' => 'Ros', 'gender' => 'female', 'dept' => $deptDesign, 'email' => 'maly.ros@university.edu.kh'],
            ['code' => 'TCH-0108', 'first' => 'Piseth', 'last' => 'Loch', 'gender' => 'male', 'dept' => $deptLang, 'email' => 'piseth.loch@university.edu.kh'],
        ];

        $teachers = [];
        foreach ($teacherDefs as $i => $t) {
            $teachers[] = Teacher::firstOrCreate(
                ['teacher_code' => $t['code']],
                [
                    'first_name' => $t['first'],
                    'last_name' => $t['last'],
                    'gender' => $t['gender'],
                    'date_of_birth' => '198' . ($i % 9) . '-05-15',
                    'email' => $t['email'],
                    'phone' => '012 ' . (300 + $i) . ' ' . (410 + $i),
                    'address' => 'Phnom Penh, Cambodia',
                    'department_id' => $t['dept']->id,
                    'hire_date' => '2022-09-01',
                    'employment_status' => 'active',
                ]
            );
        }

        // 7. Students (24 realistic students distributed across classes)
        $studentNames = [
            ['Sovann', 'Chea', 'male'],
            ['Chanthou', 'Ouk', 'female'],
            ['Ratanak', 'Seng', 'male'],
            ['Sreypov', 'Kheng', 'female'],
            ['Borey', 'Ly', 'male'],
            ['Kanya', 'Touch', 'female'],
            ['Visal', 'Chhun', 'male'],
            ['Leakhena', 'Pich', 'female'],
            ['Narith', 'Mao', 'male'],
            ['Sreyrath', 'Heng', 'female'],
            ['Kosal', 'Yim', 'male'],
            ['Sophea', 'Vong', 'female'],
            ['Phearun', 'Kong', 'male'],
            ['Molika', 'Tep', 'female'],
            ['Chamroeun', 'Duong', 'male'],
            ['Nita', 'Suon', 'female'],
            ['Vicheka', 'Prak', 'male'],
            ['Sotheary', 'Lim', 'female'],
            ['Panha', 'Noun', 'male'],
            ['Dalin', 'Eam', 'female'],
            ['Bunthoeun', 'Koy', 'male'],
            ['Raksa', 'Chou', 'female'],
            ['Mony', 'Sar', 'male'],
            ['Sreymom', 'Pen', 'female'],
        ];

        $students = [];
        foreach ($studentNames as $idx => $s) {
            $num = 101 + $idx;
            $code = "STU-2026-{$num}";
            $class = $classes[$idx % count($classes)];

            $students[] = Student::firstOrCreate(
                ['student_code' => $code],
                [
                    'first_name' => $s[0],
                    'last_name' => $s[1],
                    'gender' => $s[2],
                    'date_of_birth' => '200' . ($idx % 5 + 3) . '-0' . (($idx % 9) + 1) . '-12',
                    'email' => strtolower($s[0] . '.' . $s[1] . $num) . '@student.edu.kh',
                    'phone' => '096 ' . (400 + $idx) . ' ' . (710 + $idx),
                    'address' => 'Phnom Penh, Cambodia',
                    'class_id' => $class->id,
                    'enrollment_date' => '2026-10-01',
                    'status' => $idx === 23 ? 'inactive' : 'active',
                ]
            );
        }

        // 8. Courses
        $courseDefs = [
            ['code' => 'CS101', 'name' => 'Introduction to Programming', 'major' => $majors[0], 'type' => 'core'],
            ['code' => 'CS202', 'name' => 'Web Application Development', 'major' => $majors[0], 'type' => 'core'],
            ['code' => 'CS205', 'name' => 'Database Management Systems', 'major' => $majors[1], 'type' => 'core'],
            ['code' => 'MIS201', 'name' => 'Enterprise Resource Planning', 'major' => $majors[1], 'type' => 'core'],
            ['code' => 'NET101', 'name' => 'Computer Networking Fundamentals', 'major' => $majors[2], 'type' => 'core'],
            ['code' => 'SEC201', 'name' => 'Cyber Security Essentials', 'major' => $majors[2], 'type' => 'elective'],
            ['code' => 'ACC101', 'name' => 'Principles of Accounting', 'major' => $majors[3], 'type' => 'core'],
            ['code' => 'FIN201', 'name' => 'Corporate Finance', 'major' => $majors[3], 'type' => 'core'],
            ['code' => 'DES101', 'name' => 'Visual Design & Typography', 'major' => $majors[4], 'type' => 'core'],
            ['code' => 'ENG101', 'name' => 'Business Communication', 'major' => $majors[5], 'type' => 'general'],
        ];

        $courses = [];
        foreach ($courseDefs as $c) {
            $courses[] = Course::firstOrCreate(
                ['course_code' => $c['code']],
                [
                    'name' => $c['name'],
                    'description' => $c['name'] . ' curriculum module',
                    'major_id' => $c['major']->id,
                    'credit_hours' => 3,
                    'lecture_hours' => 30,
                    'lab_hours' => 15,
                    'course_type' => $c['type'],
                    'is_active' => true,
                ]
            );
        }

        // 9. Course Offerings
        $offerings = [];
        foreach ($courses as $i => $course) {
            $offCode = $course->course_code . '-S1';
            $offerings[] = CourseOffering::firstOrCreate(
                ['offering_code' => $offCode],
                [
                    'course_id' => $course->id,
                    'class_id' => $classes[$i % count($classes)]->id,
                    'teacher_id' => $teachers[$i % count($teachers)]->id,
                    'semester_id' => $sem1->id,
                    'section_name' => 'Section A',
                    'capacity' => 40,
                    'room' => 'Room ' . (201 + $i),
                    'status' => $i % 3 === 0 ? 'ongoing' : 'scheduled',
                ]
            );
        }

        // 10. Enrollments
        foreach ($students as $idx => $student) {
            $offeringA = $offerings[$idx % count($offerings)];
            $offeringB = $offerings[($idx + 2) % count($offerings)];

            foreach ([$offeringA, $offeringB] as $k => $off) {
                $mid = 70 + (($idx * 3 + $k * 7) % 28);
                $fin = 68 + (($idx * 5 + $k * 4) % 30);
                $tot = round(($mid * 0.4) + ($fin * 0.6), 2);
                $grade = $tot >= 90 ? 'A' : ($tot >= 80 ? 'B+' : ($tot >= 75 ? 'B' : 'C+'));
                $gp = $tot >= 90 ? 4.0 : ($tot >= 80 ? 3.5 : ($tot >= 75 ? 3.0 : 2.5));

                Enrollment::firstOrCreate(
                    [
                        'student_id' => $student->id,
                        'course_offering_id' => $off->id,
                    ],
                    [
                        'enrollment_date' => '2026-10-02',
                        'status' => 'enrolled',
                        'midterm_score' => $mid,
                        'final_score' => $fin,
                        'total_score' => $tot,
                        'letter_grade' => $grade,
                        'grade_point' => $gp,
                    ]
                );
            }
        }

        // 10b. Ensure every class has 30 students and enroll them in the class's course offerings
        $firstNamesPool = [
            'Dara', 'Sokha', 'Vannak', 'Bopha', 'Sreyneang', 'Rithy', 'Maly', 'Piseth',
            'Sovann', 'Chanthou', 'Ratanak', 'Sreypov', 'Borey', 'Kanya', 'Visal',
            'Leakhena', 'Narith', 'Sreyrath', 'Kosal', 'Sophea', 'Phearun', 'Molika',
            'Chamroeun', 'Nita', 'Vicheka', 'Sotheary', 'Panha', 'Dalin', 'Bunthoeun', 'Raksa',
        ];
        $lastNamesPool = [
            'Chea', 'Ouk', 'Seng', 'Kheng', 'Ly', 'Touch', 'Chhun', 'Pich',
            'Mao', 'Heng', 'Yim', 'Vong', 'Kong', 'Tep', 'Duong',
            'Suon', 'Prak', 'Lim', 'Noun', 'Eam', 'Koy', 'Chou', 'Sar', 'Pen',
        ];

        $allClasses = UniversityClass::all();
        $seqCounter = 1000;

        foreach ($allClasses as $cls) {
            if ($cls->capacity < 35) {
                $cls->update(['capacity' => 40]);
            }

            $existingCount = Student::where('class_id', $cls->id)->count();
            for ($n = $existingCount; $n < 30; $n++) {
                $seqCounter++;
                $fName = $firstNamesPool[$n % count($firstNamesPool)];
                $lName = $lastNamesPool[($n + $cls->id) % count($lastNamesPool)];
                $code = 'STU-' . str_pad((string) $cls->id, 2, '0', STR_PAD_LEFT) . '-' . str_pad((string) ($n + 1), 3, '0', STR_PAD_LEFT);
                $email = strtolower($fName . '.' . $lName . '.c' . $cls->id . 'n' . ($n + 1)) . '@student.edu.kh';

                Student::firstOrCreate(
                    ['student_code' => $code],
                    [
                        'first_name' => $fName,
                        'last_name' => $lName,
                        'gender' => $n % 2 === 0 ? 'male' : 'female',
                        'date_of_birth' => '200' . (($n % 5) + 3) . '-0' . (($n % 9) + 1) . '-15',
                        'email' => $email,
                        'phone' => '096 ' . (200 + ($seqCounter % 700)) . ' ' . (100 + ($n * 11) % 899),
                        'address' => 'Phnom Penh, Cambodia',
                        'class_id' => $cls->id,
                        'enrollment_date' => '2026-10-01',
                        'status' => 'active',
                    ]
                );
            }

            // Enroll all students of this class into every course offering of this class
            $classStudents = Student::where('class_id', $cls->id)->get();
            $classOfferings = CourseOffering::where('class_id', $cls->id)->get();

            foreach ($classOfferings as $off) {
                if ($off->capacity < $classStudents->count()) {
                    $off->update(['capacity' => max(40, $classStudents->count())]);
                }

                foreach ($classStudents as $idx => $stu) {
                    $mid = 65 + (($idx * 3) % 33);
                    $fin = 68 + (($idx * 5) % 30);
                    $tot = round(($mid * 0.4) + ($fin * 0.6), 2);
                    $grade = $tot >= 90 ? 'A' : ($tot >= 80 ? 'B+' : ($tot >= 75 ? 'B' : 'C+'));
                    $gp = $tot >= 90 ? 4.0 : ($tot >= 80 ? 3.5 : ($tot >= 75 ? 3.0 : 2.5));

                    Enrollment::firstOrCreate(
                        [
                            'student_id' => $stu->id,
                            'course_offering_id' => $off->id,
                        ],
                        [
                            'enrollment_date' => '2026-10-02',
                            'status' => 'enrolled',
                            'midterm_score' => $mid,
                            'final_score' => $fin,
                            'total_score' => $tot,
                            'letter_grade' => $grade,
                            'grade_point' => $gp,
                        ]
                    );
                }
            }
        }

        // 11. Class Schedules (Timetable)
        $days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        $slots = [
            ['07:30', '09:30'],
            ['09:45', '11:45'],
            ['13:30', '15:30'],
            ['17:30', '19:30'],
        ];

        foreach ($offerings as $i => $off) {
            $day = $days[$i % count($days)];
            $slot = $slots[$i % count($slots)];

            ClassSchedule::firstOrCreate(
                [
                    'course_offering_id' => $off->id,
                    'day_of_week' => $day,
                    'start_time' => $slot[0],
                ],
                [
                    'end_time' => $slot[1],
                    'room' => $off->room,
                    'notes' => 'Regular weekly lecture',
                ]
            );
        }

        // 12. Attendances
        $attStatuses = ['present', 'present', 'present', 'present', 'late', 'absent', 'excused'];
        $dates = [now()->subDays(2)->toDateString(), now()->subDay()->toDateString(), now()->toDateString()];

        $allEnrollments = Enrollment::with('courseOffering')->take(25)->get();
        foreach ($allEnrollments as $idx => $en) {
            foreach ($dates as $dIdx => $date) {
                $status = $attStatuses[($idx + $dIdx) % count($attStatuses)];
                Attendance::firstOrCreate(
                    [
                        'student_id' => $en->student_id,
                        'course_offering_id' => $en->course_offering_id,
                        'attendance_date' => $date,
                    ],
                    [
                        'status' => $status,
                        'remarks' => $status === 'late' ? 'Arrived 10 mins late' : null,
                    ]
                );
            }
        }

        // 13. Exams & Exam Results
        foreach (array_slice($offerings, 0, 5) as $i => $off) {
            $exam = Exam::firstOrCreate(
                [
                    'course_offering_id' => $off->id,
                    'name' => 'Midterm Examination',
                ],
                [
                    'exam_type' => 'midterm',
                    'exam_date' => now()->addDays(5 + $i * 2)->toDateString(),
                    'start_time' => '09:00',
                    'end_time' => '11:00',
                    'max_score' => 100,
                    'room' => $off->room,
                    'status' => $i === 0 ? 'completed' : 'scheduled',
                ]
            );

            if ($i === 0) {
                $offEnrollments = Enrollment::where('course_offering_id', $off->id)->get();
                foreach ($offEnrollments as $eIdx => $en) {
                    ExamResult::firstOrCreate(
                        [
                            'exam_id' => $exam->id,
                            'student_id' => $en->student_id,
                        ],
                        [
                            'score' => 72 + (($eIdx * 6) % 26),
                            'remarks' => 'Good performance',
                            'graded_at' => now(),
                        ]
                    );
                }
            }
        }

        // 14. Fee Types, Student Fees & Payments
        $tuitionFeeType = FeeType::firstOrCreate(
            ['code' => 'TUITION-SEM'],
            [
                'name' => 'Semester Tuition Fee',
                'default_amount' => 450.00,
                'is_recurring' => true,
                'is_active' => true,
            ]
        );

        $labFeeType = FeeType::firstOrCreate(
            ['code' => 'LAB-FEE'],
            [
                'name' => 'Computer Lab & Library Fee',
                'default_amount' => 65.00,
                'is_recurring' => true,
                'is_active' => true,
            ]
        );

        foreach (array_slice($students, 0, 12) as $idx => $student) {
            $feeType = $idx % 3 === 0 ? $labFeeType : $tuitionFeeType;
            $amount = $feeType->default_amount;
            $discount = $idx % 4 === 0 ? 50.00 : 0.00;
            $net = $amount - $discount;

            $status = $idx < 5 ? 'paid' : ($idx < 9 ? 'partially_paid' : 'pending');

            $fee = StudentFee::firstOrCreate(
                [
                    'student_id' => $student->id,
                    'fee_type_id' => $feeType->id,
                    'due_date' => '2026-11-15',
                ],
                [
                    'description' => $feeType->name . ' - Semester 1',
                    'amount' => $amount,
                    'discount_amount' => $discount,
                    'status' => $status,
                ]
            );

            if ($status !== 'pending' && !$fee->payments()->exists()) {
                $paidAmount = $status === 'paid' ? $net : round($net * 0.5, 2);
                Payment::create([
                    'student_fee_id' => $fee->id,
                    'receipt_number' => 'RCP-DEMO-' . str_pad((string) ($idx + 1), 4, '0', STR_PAD_LEFT),
                    'amount' => $paidAmount,
                    'payment_method' => $idx % 2 === 0 ? 'aba_payway' : 'cash',
                    'payment_date' => now()->subDays($idx),
                    'status' => 'completed',
                    'remarks' => 'Demo tuition payment',
                ]);
            }
        }

        // 15. Announcements
        $adminUser = User::firstOrCreate(
            ['email' => 'admin@university.edu.kh'],
            [
                'name' => 'UMS Admin',
                'password' => Hash::make('password123'),
            ]
        );

        $announcementDefs = [
            [
                'title' => 'Midterm Examination Schedule Released',
                'type' => 'exam',
                'target_audience' => 'all',
                'is_pinned' => true,
                'content' => 'Midterm examinations for Semester 1 (2026-2027) will begin next week. Please check the Exams & Gradebook page for room assignments and times.',
            ],
            [
                'title' => 'Tuition Fee Payment Reminder',
                'type' => 'urgent',
                'target_audience' => 'students',
                'is_pinned' => true,
                'content' => 'Students with pending Semester 1 tuition balances are kindly reminded to complete payment at the Finance Office or via ABA PayWay.',
            ],
            [
                'title' => 'Tech Career Fair & Hackathon 2026',
                'type' => 'event',
                'target_audience' => 'all',
                'is_pinned' => false,
                'content' => 'Join us at the Main Campus auditorium for industry talks, CV clinics, and the annual student coding hackathon.',
            ],
            [
                'title' => 'Faculty Workshop on Modern Teaching Tools',
                'type' => 'academic',
                'target_audience' => 'teachers',
                'is_pinned' => false,
                'content' => 'All lecturers are invited to attend the digital gradebook and attendance tracking orientation session on Friday at 2:00 PM.',
            ],
        ];

        foreach ($announcementDefs as $ann) {
            Announcement::firstOrCreate(
                ['title' => $ann['title']],
                [
                    'created_by' => $adminUser->id,
                    'content' => $ann['content'],
                    'type' => $ann['type'],
                    'target_audience' => $ann['target_audience'],
                    'is_published' => true,
                    'is_pinned' => $ann['is_pinned'],
                    'published_at' => now(),
                ]
            );
        }

        // 16. Default Settings
        $defaultSettings = [
            'university_name' => 'SETEC University',
            'university_short_name' => 'UniManage',
            'contact_email' => 'info@university.edu.kh',
            'contact_phone' => '+855 23 880 612',
            'address' => 'Russian Federation Blvd, Phnom Penh, Cambodia',
            'passing_grade' => '50',
        ];

        foreach ($defaultSettings as $key => $value) {
            Setting::firstOrCreate(
                ['key' => $key],
                [
                    'value' => $value,
                    'group' => 'general',
                    'type' => $key === 'passing_grade' ? 'number' : 'text',
                    'is_public' => true,
                ]
            );
        }
    }
}
