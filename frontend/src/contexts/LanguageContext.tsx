import { createContext, useContext, useEffect, useState } from "react";

export type Language = "en" | "km";

const TRANSLATIONS: Record<Language, Record<string, string>> = {
  en: {
    // App & Sidebar
    app_name: "ZENO",
    app_subtitle: "UNIVERSITY",
    main_menu: "Main Menu",
    admin_role: "Administrator",
    super_admin: "Super Administrator",
    welcome_back: "Welcome back to ZENO University · Think Beyond. Create Tomorrow.",
    jump_to_page: "Jump to page...",
    notifications: "Notifications",
    notifications_empty:
      "System is up to date. Check the Dashboard for recent student, teacher, and enrollment activities.",

    // Navigation / Pages
    nav_dashboard: "Dashboard",
    nav_students: "Students",
    nav_teachers: "Teachers",
    nav_courses: "Courses",
    nav_course_offerings: "Course Offerings",
    nav_classes: "Classes",
    nav_departments: "Departments",
    nav_majors: "Majors",
    nav_academic_years: "Academic Years",
    nav_semesters: "Semesters",
    nav_enrollments: "Enrollments",
    nav_attendance: "Attendance",
    nav_schedules: "Timetable",
    nav_exams: "Exams & Grades",
    nav_fees: "Tuition & Fees",
    nav_announcements: "Announcements",
    nav_settings: "Settings",

    // Common UI
    refresh: "Refresh",
    save: "Save",
    saving: "Saving...",
    cancel: "Cancel",
    close: "Close",
    edit: "Edit",
    delete: "Delete",
    view: "View",
    actions: "Actions",
    search: "Search",
    status: "Status",
    active: "Active",
    inactive: "Inactive",
    all: "All",
    live: "Live",
    loading: "Loading...",
    try_again: "Try Again",
    no_data: "No records found.",
    code: "Code",
    name: "Name",
    email: "Email",
    phone: "Phone",
    address: "Address",
    description: "Description",
    room: "Room",
    date: "Date",
    type: "Type",
    total: "Total",

    // Dashboard & StatsCards
    dashboard_overview: "Dashboard Overview",
    dashboard_subtitle: "Here's what's happening at your university today.",
    total_students: "Total Students",
    total_teachers: "Total Teachers",
    total_courses: "Total Courses",
    total_classes: "Total Classes",
    enrollments_sub: "enrollments",
    departments_sub: "departments",
    offerings_sub: "offerings",
    majors_sub: "majors",
    students_by_major: "Students & Classes by Major",
    students_by_major_sub: "Distribution of enrolled students across academic majors",
    attendance_rate: "Attendance Rate",
    tuition_collection: "Tuition Collection",
    recent_activities: "Recent Activities",
    upcoming_exams_notices: "Upcoming Exams & Notices",
    academic_info: "Academic Information",
    academic_year: "Academic Year",
    current_semester: "Current Semester",
    institution: "Institution",
    present: "Present",
    absent: "Absent",
    late: "Late",
    excused: "Excused",

    // Attendance
    attendance_title: "Student Attendance",
    attendance_subtitle: "Take daily roll call and track attendance by course offering.",
    course_offering: "Course Offering",
    mark_all_present: "Mark All Present",
    save_attendance: "Save Attendance",
    export_all_pdf: "Export All PDF",
    export_absent_pdf: "Export Absent PDF",
    student_code: "Student Code",
    student_name: "Student Name",
    remarks: "Remarks",
    remarks_placeholder: "Optional note...",

    // Students
    students_title: "Students",
    students_subtitle: "Manage and monitor all university students.",
    add_student: "Add Student",
    search_students: "Search students...",
    student: "Student",
    gender: "Gender",
    class_label: "Class",

    // Teachers
    teachers_title: "Teachers",
    teachers_subtitle: "Manage and monitor all university teachers.",
    add_teacher: "Add Teacher",
    search_teachers: "Search teachers...",
    teacher: "Teacher",
    department: "Department",
    hire_date: "Hire Date",

    // Courses
    courses_title: "Courses",
    courses_subtitle: "Manage university curriculum courses and credit hours.",
    add_course: "Add Course",
    search_courses: "Search courses...",
    course_code: "Course Code",
    course_name: "Course Name",
    credits: "Credits",

    // Course Offerings
    offerings_title: "Course Offerings",
    offerings_subtitle: "Manage scheduled course sections, instructors, and capacities.",
    add_offering: "Add Course Offering",
    search_offerings: "Search course offerings...",
    offering_code: "Offering Code",
    section: "Section",
    capacity: "Capacity",

    // Classes
    classes_title: "Classes",
    classes_subtitle: "Manage student classes, rooms, and academic year assignments.",
    add_class: "Add Class",
    search_classes: "Search classes...",
    year_level: "Year Level",

    // Departments
    departments_title: "Departments",
    departments_subtitle: "Manage university academic departments and campuses.",
    add_department: "Add Department",
    search_departments: "Search departments...",
    campus: "Campus",

    // Majors
    majors_title: "Majors",
    majors_subtitle: "Manage degree majors and duration under departments.",
    add_major: "Add Major",
    search_majors: "Search majors...",
    duration_years: "Duration (Years)",

    // Academic Years
    academic_years_title: "Academic Years",
    academic_years_subtitle: "Manage university academic year calendars.",
    add_academic_year: "Add Academic Year",
    start_date: "Start Date",
    end_date: "End Date",
    current: "Current",

    // Semesters
    semesters_title: "Semesters",
    semesters_subtitle: "Manage academic semesters and active terms.",
    add_semester: "Add Semester",
    semester_number: "Semester #",

    // Enrollments
    enrollments_title: "Enrollments",
    enrollments_subtitle: "Manage student course registrations and academic enrollment records.",
    add_enrollment: "Add Enrollment",
    search_enrollments: "Search enrollments...",
    enrolled: "Enrolled",
    completed: "Completed",
    enrollment_date: "Enrollment Date",
    grade: "Grade",

    // Timetable / Schedules
    schedules_title: "Class Timetable & Schedules",
    schedules_subtitle: "Weekly schedule for all course offerings, rooms, and instructors.",
    add_schedule: "Add Schedule",
    all_days: "All Days",
    day_of_week: "Day of Week",
    start_time: "Start Time",
    end_time: "End Time",

    // Exams
    exams_title: "Exams & Gradebook",
    exams_subtitle: "Schedule exams, quizzes, and record student scores.",
    schedule_exam: "Schedule Exam",
    exam_name: "Exam Name",
    max_score: "Max Score",
    grades: "Grades",
    save_scores: "Save Scores",

    // Fees
    fees_title: "Tuition & Fee Management",
    fees_subtitle: "Manage student tuition invoices, fee types, and payment receipts.",
    new_fee_type: "New Fee Type",
    assign_fee: "Assign Fee",
    total_billed: "Total Billed",
    total_collected: "Total Collected",
    outstanding_balance: "Outstanding Balance",
    fee_type: "Fee Type",
    net_amount: "Net Amount",
    paid: "Paid",
    due_date: "Due Date",
    pay: "Pay",

    // Announcements
    announcements_title: "School Announcements",
    announcements_subtitle: "Publish notices for students, teachers, and staff.",
    new_announcement: "New Announcement",
    pinned: "Pinned",
    audience: "Audience",
    publish: "Publish",

    // Settings
    settings_title: "System Settings",
    settings_subtitle: "Manage university configuration and campus locations.",
    general_config: "General Configuration",
    general_config_sub: "Basic institutional details and academic defaults",
    university_name: "University Name",
    short_name: "Short Name",
    contact_email: "Contact Email",
    contact_phone: "Contact Phone",
    passing_grade: "Default Passing Grade (%)",
    save_settings: "Save Settings",
    campuses: "Campuses",
    campuses_sub: "Manage university campus locations",
    add_campus: "Add Campus",
  },
  km: {
    // App & Sidebar
    app_name: "ZENO",
    app_subtitle: "សាកលវិទ្យាល័យ ហ្សេណូ",
    main_menu: "ម៉ឺនុយមេ",
    admin_role: "អ្នកគ្រប់គ្រង",
    super_admin: "អ្នកគ្រប់គ្រងជាន់ខ្ពស់",
    welcome_back: "សូមស្វាគមន៍មកកាន់ សាកលវិទ្យាល័យ ZENO",
    jump_to_page: "ស្វែងរកទំព័រ...",
    notifications: "សេចក្តីជូនដំណឹង",
    notifications_empty:
      "ប្រព័ន្ធដំណើរការធម្មតា។ សូមពិនិត្យ Dashboard សម្រាប់សកម្មភាពថ្មីៗរបស់សិស្ស គ្រូ និងការចុះឈ្មោះ។",

    // Navigation / Pages
    nav_dashboard: "ផ្ទាំងគ្រប់គ្រង",
    nav_students: "សិស្ស / និស្សិត",
    nav_teachers: "គ្រូបង្រៀន",
    nav_courses: "មុខវិជ្ជា",
    nav_course_offerings: "វគ្គសិក្សាបើកបង្រៀន",
    nav_classes: "ថ្នាក់រៀន",
    nav_departments: "ដេប៉ាតឺម៉ង់",
    nav_majors: "ជំនាញសិក្សា",
    nav_academic_years: "ឆ្នាំសិក្សា",
    nav_semesters: "ឆមាស",
    nav_enrollments: "ការចុះឈ្មោះរៀន",
    nav_attendance: "វត្តមានសិស្ស",
    nav_schedules: "កាលវិភាគរៀន",
    nav_exams: "ការប្រឡង និងពិន្ទុ",
    nav_fees: "ថ្លៃសិក្សា និងការបង់ប្រាក់",
    nav_announcements: "សេចក្តីជូនដំណឹង",
    nav_settings: "ការកំណត់ប្រព័ន្ធ",

    // Common UI
    refresh: "ផ្ទុកឡើងវិញ",
    save: "រក្សាទុក",
    saving: "កំពុងរក្សាទុក...",
    cancel: "បោះបង់",
    close: "បិទ",
    edit: "កែសម្រួល",
    delete: "លុប",
    view: "មើលលម្អិត",
    actions: "សកម្មភាព",
    search: "ស្វែងរក",
    status: "ស្ថានភាព",
    active: "សកម្ម",
    inactive: "អសកម្ម",
    all: "ទាំងអស់",
    live: "ផ្ទាល់",
    loading: "កំពុងផ្ទុក...",
    try_again: "ព្យាយាមម្តងទៀត",
    no_data: "មិនមានទិន្នន័យទេ។",
    code: "លេខកូដ",
    name: "ឈ្មោះ",
    email: "អ៊ីមែល",
    phone: "លេខទូរស័ព្ទ",
    address: "អាសយដ្ឋាន",
    description: "ការពិពណ៌នា",
    room: "បន្ទប់",
    date: "ថ្ងៃ ខែ ឆ្នាំ",
    type: "ប្រភេទ",
    total: "សរុប",

    // Dashboard & StatsCards
    dashboard_overview: "ទិដ្ឋភាពទូទៅ",
    dashboard_subtitle: "ទិន្នន័យសង្ខេបនៃសកម្មភាពសាកលវិទ្យាល័យថ្ងៃនេះ",
    total_students: "សិស្សសរុប",
    total_teachers: "គ្រូបង្រៀនសរុប",
    total_courses: "មុខវិជ្ជាសរុប",
    total_classes: "ថ្នាក់រៀនសរុប",
    enrollments_sub: "ការចុះឈ្មោះរៀន",
    departments_sub: "ដេប៉ាតឺម៉ង់",
    offerings_sub: "វគ្គសិក្សា",
    majors_sub: "ជំនាញ",
    students_by_major: "ចំនួនសិស្ស និងថ្នាក់តាមជំនាញ",
    students_by_major_sub: "ការបែងចែកសិស្សតាមជំនាញសិក្សានីមួយៗ",
    attendance_rate: "អត្រាវត្តមានសិស្ស",
    tuition_collection: "ការប្រមូលថ្លៃសិក្សា",
    recent_activities: "សកម្មភាពថ្មីៗ",
    upcoming_exams_notices: "ការប្រឡង និងដំណឹងថ្មីៗ",
    academic_info: "ព័ត៌មានសិក្សា",
    academic_year: "ឆ្នាំសិក្សា",
    current_semester: "ឆមាសបច្ចុប្បន្ន",
    institution: "ទីតាំងសាលា",
    present: "មករៀន",
    absent: "អវត្តមាន",
    late: "មកយឺត",
    excused: "សុំច្បាប់",

    // Attendance
    attendance_title: "ស្រង់វត្តមានសិស្ស",
    attendance_subtitle: "កត់ត្រាវត្តមានសិស្សប្រចាំថ្ងៃតាមមុខវិជ្ជានីមួយៗ",
    course_offering: "មុខវិជ្ជា / វគ្គសិក្សា",
    mark_all_present: "ដាក់មករៀនទាំងអស់",
    save_attendance: "រក្សាទុកវត្តមាន",
    export_all_pdf: "ទាញយក PDF រួម",
    export_absent_pdf: "ទាញយក PDF អ្នកឈប់",
    student_code: "លេខកូដសិស្ស",
    student_name: "ឈ្មោះសិស្ស",
    remarks: "កំណត់សម្គាល់",
    remarks_placeholder: "កំណត់សម្គាល់បន្ថែម...",

    // Students
    students_title: "សិស្ស / និស្សិត",
    students_subtitle: "គ្រប់គ្រង និងតាមដានព័ត៌មានសិស្សទាំងអស់ក្នុងសាលា",
    add_student: "បន្ថែមសិស្ស",
    search_students: "ស្វែងរកសិស្ស...",
    student: "សិស្ស",
    gender: "ភេទ",
    class_label: "ថ្នាក់រៀន",

    // Teachers
    teachers_title: "គ្រូបង្រៀន",
    teachers_subtitle: "គ្រប់គ្រង និងតាមដានព័ត៌មានគ្រូបង្រៀនទាំងអស់",
    add_teacher: "បន្ថែមគ្រូបង្រៀន",
    search_teachers: "ស្វែងរកគ្រូបង្រៀន...",
    teacher: "គ្រូបង្រៀន",
    department: "ដេប៉ាតឺម៉ង់",
    hire_date: "ថ្ងៃចូលបម្រើការ",

    // Courses
    courses_title: "មុខវិជ្ជា",
    courses_subtitle: "គ្រប់គ្រងមុខវិជ្ជាសិក្សា និងចំនួនក្រេឌីត",
    add_course: "បន្ថែមមុខវិជ្ជា",
    search_courses: "ស្វែងរកមុខវិជ្ជា...",
    course_code: "កូដមុខវិជ្ជា",
    course_name: "ឈ្មោះមុខវិជ្ជា",
    credits: "ក្រេឌីត",

    // Course Offerings
    offerings_title: "វគ្គសិក្សាបើកបង្រៀន",
    offerings_subtitle: "គ្រប់គ្រងក្រុមសិក្សា គ្រូបង្រៀន និងចំនួនទទួលសិស្ស",
    add_offering: "បន្ថែមវគ្គសិក្សា",
    search_offerings: "ស្វែងរកវគ្គសិក្សា...",
    offering_code: "កូដវគ្គសិក្សា",
    section: "ក្រុម / វេន",
    capacity: "ចំនួនអតិបរមា",

    // Classes
    classes_title: "ថ្នាក់រៀន",
    classes_subtitle: "គ្រប់គ្រងថ្នាក់រៀន បន្ទប់រៀន និងឆ្នាំសិក្សា",
    add_class: "បន្ថែមថ្នាក់រៀន",
    search_classes: "ស្វែងរកថ្នាក់រៀន...",
    year_level: "កម្រិតឆ្នាំ",

    // Departments
    departments_title: "ដេប៉ាតឺម៉ង់",
    departments_subtitle: "គ្រប់គ្រងដេប៉ាតឺម៉ង់ និងទីតាំងសាលា",
    add_department: "បន្ថែមដេប៉ាតឺម៉ង់",
    search_departments: "ស្វែងរកដេប៉ាតឺម៉ង់...",
    campus: "ទីតាំងសាលា",

    // Majors
    majors_title: "ជំនាញសិក្សា",
    majors_subtitle: "គ្រប់គ្រងជំនាញសិក្សា និងរយៈពេលសិក្សា",
    add_major: "បន្ថែមជំនាញ",
    search_majors: "ស្វែងរកជំនាញ...",
    duration_years: "រយៈពេល (ឆ្នាំ)",

    // Academic Years
    academic_years_title: "ឆ្នាំសិក្សា",
    academic_years_subtitle: "គ្រប់គ្រងប្រតិទិនឆ្នាំសិក្សារបស់សាលា",
    add_academic_year: "បន្ថែមឆ្នាំសិក្សា",
    start_date: "ថ្ងៃចាប់ផ្តើម",
    end_date: "ថ្ងៃបញ្ចប់",
    current: "បច្ចុប្បន្ន",

    // Semesters
    semesters_title: "ឆមាស",
    semesters_subtitle: "គ្រប់គ្រងឆមាសសិក្សា និងឆមាសបច្ចុប្បន្ន",
    add_semester: "បន្ថែមឆមាស",
    semester_number: "ឆមាសទី",

    // Enrollments
    enrollments_title: "ការចុះឈ្មោះរៀន",
    enrollments_subtitle: "គ្រប់គ្រងការចុះឈ្មោះរៀនរបស់សិស្សតាមមុខវិជ្ជា",
    add_enrollment: "ចុះឈ្មោះសិស្ស",
    search_enrollments: "ស្វែងរកការចុះឈ្មោះ...",
    enrolled: "កំពុងសិក្សា",
    completed: "បានបញ្ចប់",
    enrollment_date: "ថ្ងៃចុះឈ្មោះ",
    grade: "និទ្ទេស",

    // Timetable / Schedules
    schedules_title: "កាលវិភាគរៀនប្រចាំសប្តាហ៍",
    schedules_subtitle: "តារាងម៉ោងរៀន បន្ទប់ និងគ្រូបង្រៀនសម្រាប់គ្រប់វគ្គសិក្សា",
    add_schedule: "បន្ថែមកាលវិភាគ",
    all_days: "គ្រប់ថ្ងៃ",
    day_of_week: "ថ្ងៃប្រចាំសប្តាហ៍",
    start_time: "ម៉ោងចាប់ផ្តើម",
    end_time: "ម៉ោងបញ្ចប់",

    // Exams
    exams_title: "ការប្រឡង និងតារាងពិន្ទុ",
    exams_subtitle: "កំណត់កាលវិភាគប្រឡង និងបញ្ចូលពិន្ទុសិស្ស",
    schedule_exam: "បង្កើតការប្រឡង",
    exam_name: "ឈ្មោះការប្រឡង",
    max_score: "ពិន្ទុអតិបរមា",
    grades: "ពិន្ទុ",
    save_scores: "រក្សាទុកពិន្ទុ",

    // Fees
    fees_title: "ថ្លៃសិក្សា និងការបង់ប្រាក់",
    fees_subtitle: "គ្រប់គ្រងវិក្កយបត្រថ្លៃសិក្សា ប្រភេទថ្លៃសេវា និងបង្កាន់ដៃបង់ប្រាក់",
    new_fee_type: "ប្រភេទថ្លៃថ្មី",
    assign_fee: "ចេញវិក្កយបត្រ",
    total_billed: "ទឹកប្រាក់សរុប",
    total_collected: "ប្រាក់ប្រមូលបាន",
    outstanding_balance: "ប្រាក់នៅខ្វះ",
    fee_type: "ប្រភេទថ្លៃសិក្សា",
    net_amount: "ទឹកប្រាក់ត្រូវបង់",
    paid: "បានបង់",
    due_date: "ថ្ងៃផុតកំណត់",
    pay: "បង់ប្រាក់",

    // Announcements
    announcements_title: "សេចក្តីជូនដំណឹង",
    announcements_subtitle: "ផ្សព្វផ្សាយដំណឹងសម្រាប់សិស្ស គ្រូ និងបុគ្គលិក",
    new_announcement: "បង្កើតដំណឹងថ្មី",
    pinned: "ខ្ទាស់ខាងលើ",
    audience: "គោលដៅ",
    publish: "ផ្សព្វផ្សាយ",

    // Settings
    settings_title: "ការកំណត់ប្រព័ន្ធ",
    settings_subtitle: "គ្រប់គ្រងព័ត៌មានទូទៅរបស់សាកលវិទ្យាល័យ និងទីតាំងសាលា",
    general_config: "ការកំណត់ទូទៅ",
    general_config_sub: "ព័ត៌មានស្ថាប័ន និងលក្ខខណ្ឌសិក្សា",
    university_name: "ឈ្មោះសាកលវិទ្យាល័យ",
    short_name: "ឈ្មោះកាត់",
    contact_email: "អ៊ីមែលទំនាក់ទំនង",
    contact_phone: "លេខទូរស័ព្ទទំនាក់ទំនង",
    passing_grade: "ពិន្ទុជាប់ (%)",
    save_settings: "រក្សាទុកការកំណត់",
    campuses: "ទីតាំងសាលា (Campuses)",
    campuses_sub: "គ្រប់គ្រងទីតាំងសាខាសាកលវិទ្យាល័យ",
    add_campus: "បន្ថែមទីតាំង",
  },
};

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem("ums_language");
    return saved === "km" ? "km" : "en";
  });

  useEffect(() => {
    localStorage.setItem("ums_language", lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleLang = () => {
    setLang((prev) => (prev === "en" ? "km" : "en"));
  };

  const t = (key: string) => {
    return TRANSLATIONS[lang][key] ?? TRANSLATIONS.en[key] ?? key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
