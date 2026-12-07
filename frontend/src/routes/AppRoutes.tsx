import { BrowserRouter, Routes, Route } from "react-router-dom";

import DashboardLayout from "../layouts/DashboardLayout";

import Dashboard from "../pages/dashboard/Dashboard";
import Students from "../pages/students/Students";
import Teachers from "../pages/teachers/Teachers.tsx";
import PlaceholderPage from "../pages/PlaceholderPage";
import Departments from "../pages/departments/Departments.tsx";
import Majors from "../pages/majors/Majors";
import Classes from "../pages/classes/Classes";
import AcademicYears from "../pages/academic-years/AcademicYears";
import Semesters from "../pages/semesters/Semesters.tsx";
import Courses from "../pages/courses/Courses.tsx";
import CourseOfferings from "../pages/course-offerings/CourseOfferings";
import Enrollments from "../pages/enrollments/Enrollments";
import AttendancePage from "../pages/attendance/Attendance";
import ClassSchedules from "../pages/schedules/ClassSchedules";
import Exams from "../pages/exams/Exams";
import Fees from "../pages/fees/Fees";
import Announcements from "../pages/announcements/Announcements";
import Settings from "../pages/settings/Settings";

export default function AppRoutes() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        {/* Dashboard */}
        <Route
          path="/"
          element={
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout>
          }
        />

        {/* Students */}
        <Route
          path="/students"
          element={
            <DashboardLayout>
              <Students />
            </DashboardLayout>
          }
        />

        {/* Teachers */}
        <Route
          path="/teachers"
          element={
            <DashboardLayout>
              <Teachers />
            </DashboardLayout>
          }
        />

        {/* Courses */}
        <Route
          path="/courses"
          element={
            <DashboardLayout>
              <Courses />
            </DashboardLayout>
          }
        />

        {/* Course Offerings */}
        <Route
          path="/course-offerings"
          element={
            <DashboardLayout>
              <CourseOfferings />
            </DashboardLayout>
          }
        />

        {/* Classes */}
        <Route
          path="/classes"
          element={
            <DashboardLayout>
              <Classes />
            </DashboardLayout>
          }
        />

        {/* Majors */}
        <Route
          path="/majors"
          element={
            <DashboardLayout>
              <Majors />
            </DashboardLayout>
          }
        />

        {/* Departments */}
        <Route
          path="/departments"
          element={
            <DashboardLayout>
              <Departments />
            </DashboardLayout>
          }
        />

        {/* Academic Years */}
        <Route
          path="/academic-years"
          element={
            <DashboardLayout>
              <AcademicYears />
            </DashboardLayout>
          }
        />

        {/* Semesters */}
        <Route
          path="/semesters"
          element={
            <DashboardLayout>
              <Semesters />
            </DashboardLayout>
          }
        />

        {/* Enrollments */}
        <Route
          path="/enrollments"
          element={
            <DashboardLayout>
              <Enrollments />
            </DashboardLayout>
          }
        />

        {/* Attendance */}
        <Route
          path="/attendance"
          element={
            <DashboardLayout>
              <AttendancePage />
            </DashboardLayout>
          }
        />

        {/* Class Schedules / Timetable */}
        <Route
          path="/schedules"
          element={
            <DashboardLayout>
              <ClassSchedules />
            </DashboardLayout>
          }
        />

        {/* Exams & Grades */}
        <Route
          path="/exams"
          element={
            <DashboardLayout>
              <Exams />
            </DashboardLayout>
          }
        />

        {/* Tuition & Fees */}
        <Route
          path="/fees"
          element={
            <DashboardLayout>
              <Fees />
            </DashboardLayout>
          }
        />

        {/* Announcements */}
        <Route
          path="/announcements"
          element={
            <DashboardLayout>
              <Announcements />
            </DashboardLayout>
          }
        />

        {/* Settings */}
        <Route
          path="/settings"
          element={
            <DashboardLayout>
              <Settings />
            </DashboardLayout>
          }
        />

        {/* 404 */}
        <Route
          path="*"
          element={
            <DashboardLayout>
              <PlaceholderPage
                title="404 - Page Not Found"
                description="The page you are looking for does not exist."
              />
            </DashboardLayout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
