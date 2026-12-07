import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "../../contexts/LanguageContext";
import {
  BookOpen,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  RefreshCw,
  GraduationCap,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";

import AddCourseForm from "./AddCourseForm";
import EditCourseForm from "./EditCourseForm";
import ViewCourseDetails from "./ViewCourseDetails";
import DeleteCourseConfirm from "./DeleteCourseConfirm";

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

interface Course {
  id: number;
  course_code: string;
  name: string;
  name_kh: string | null;
  description: string | null;
  major_id: number;
  major?: {
    id: number;
    name: string;
    code: string;
  };
  credit_hours: number;
  lecture_hours: number;
  lab_hours: number;
  course_type: "core" | "elective" | "general";
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: Course[];
}

export default function Courses() {
  const { t } = useLanguage();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showAdd, setShowAdd] = useState(false);

  const [viewId, setViewId] = useState<number | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const [deleteCourse, setDeleteCourse] = useState<Course | null>(null);

  const fetchCourses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/courses`, {
        headers: {
          Accept: "application/json",
        },
      });

      const result: ApiResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to retrieve courses.");
      }

      setCourses(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to connect to the server.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => fetchCourses());
  }, [fetchCourses]);

  // Search and Filters
  const filteredCourses = courses.filter((course) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      course.course_code.toLowerCase().includes(searchValue) ||
      course.name.toLowerCase().includes(searchValue) ||
      (course.name_kh ?? "").toLowerCase().includes(searchValue) ||
      (course.major?.name ?? "").toLowerCase().includes(searchValue);

    const matchesType =
      typeFilter === "all" || course.course_type === typeFilter;

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && course.is_active) ||
      (statusFilter === "inactive" && !course.is_active);

    return matchesSearch && matchesType && matchesStatus;
  });

  // Summary Statistics
  const totalCourses = courses.length;
  const activeCourses = courses.filter((course) => course.is_active).length;
  const inactiveCourses = totalCourses - activeCourses;
  const totalCredits = courses.reduce(
    (sum, course) => sum + course.credit_hours,
    0,
  );

  const getTypeStyle = (type: string) => {
    switch (type) {
      case "core":
        return "bg-blue-100 text-blue-700";
      case "elective":
        return "bg-purple-100 text-purple-700";
      case "general":
        return "bg-amber-100 text-amber-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  const formatType = (type: string) =>
    type.charAt(0).toUpperCase() + type.slice(1);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            {t("courses_title")}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {t("courses_subtitle")}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={fetchCourses}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            {t("refresh")}
          </button>

          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            {t("add_course")}
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">{t("total_courses")}</p>
              <h3 className="mt-2 text-2xl font-bold text-slate-800">
                {totalCourses}
              </h3>
            </div>
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <BookOpen size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Active Courses</p>
              <h3 className="mt-2 text-2xl font-bold text-green-600">
                {activeCourses}
              </h3>
            </div>
            <div className="rounded-xl bg-green-100 p-3 text-green-600">
              <CheckCircle size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Inactive Courses</p>
              <h3 className="mt-2 text-2xl font-bold text-red-600">
                {inactiveCourses}
              </h3>
            </div>
            <div className="rounded-xl bg-red-100 p-3 text-red-600">
              <XCircle size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Credit Hours</p>
              <h3 className="mt-2 text-2xl font-bold text-purple-600">
                {totalCredits}
              </h3>
            </div>
            <div className="rounded-xl bg-purple-100 p-3 text-purple-600">
              <Clock size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Course Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Search and Filters */}
        <div className="flex flex-col gap-3 border-b border-slate-200 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search course, code or major..."
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="all">All Types</option>
              <option value="core">Core</option>
              <option value="elective">Elective</option>
              <option value="general">General</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            <p>{error}</p>
            <button
              type="button"
              onClick={fetchCourses}
              className="mt-2 font-semibold underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Course</th>
                <th className="px-5 py-4 font-semibold">Major</th>
                <th className="px-5 py-4 font-semibold">Credit Hours</th>
                <th className="px-5 py-4 font-semibold">Course Type</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-slate-500"
                  >
                    Loading courses...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-slate-400"
                  >
                    Unable to load course records.
                  </td>
                </tr>
              ) : filteredCourses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <BookOpen
                      size={32}
                      className="mx-auto mb-2 text-slate-300"
                    />
                    <p className="font-medium text-slate-600">
                      No courses found
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredCourses.map((course) => (
                  <tr key={course.id} className="transition hover:bg-slate-50">
                    {/* Course */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                          <BookOpen size={19} />
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800">
                            {course.name}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {course.course_code}
                          </p>

                          {course.name_kh && (
                            <p className="mt-1 text-xs text-slate-400">
                              {course.name_kh}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Major */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <GraduationCap size={17} className="text-slate-400" />
                        <div>
                          <p className="font-medium text-slate-700">
                            {course.major?.name || "N/A"}
                          </p>
                          <p className="text-xs text-slate-400">
                            {course.major?.code || ""}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Credit Hours */}
                    <td className="px-5 py-4">
                      <span className="font-semibold text-slate-700">
                        {course.credit_hours}
                      </span>
                      <span className="ml-1 text-xs text-slate-400">
                        Credits
                      </span>
                    </td>

                    {/* Type */}
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getTypeStyle(
                          course.course_type,
                        )}`}
                      >
                        {formatType(course.course_type)}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          course.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {course.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          title="View Course"
                          onClick={() => setViewId(course.id)}
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          type="button"
                          title="Edit Course"
                          onClick={() => setEditId(course.id)}
                          className="rounded-lg p-2 text-amber-600 hover:bg-amber-50"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          title="Delete Course"
                          onClick={() => setDeleteCourse(course)}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="flex flex-col justify-between gap-2 border-t border-slate-200 px-5 py-4 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            Showing {filteredCourses.length} of {totalCourses} courses
          </p>

          <p>Total Credits: {totalCredits}</p>
        </div>
      </div>

      {/* Modals */}
      {showAdd && (
        <AddCourseForm
          onClose={() => setShowAdd(false)}
          onCreated={fetchCourses}
        />
      )}

      {viewId !== null && (
        <ViewCourseDetails courseId={viewId} onClose={() => setViewId(null)} />
      )}

      {editId !== null && (
        <EditCourseForm
          courseId={editId}
          onClose={() => setEditId(null)}
          onUpdated={fetchCourses}
        />
      )}

      {deleteCourse !== null && (
        <DeleteCourseConfirm
          courseId={deleteCourse.id}
          courseName={deleteCourse.name}
          onClose={() => setDeleteCourse(null)}
          onDeleted={fetchCourses}
        />
      )}
    </div>
  );
}
