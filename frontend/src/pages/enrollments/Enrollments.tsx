import { useEffect, useState } from "react";
import { useLanguage } from "../../contexts/LanguageContext";
import AddEnrollmentForm from "./AddEnrollmentForm";
import EditEnrollmentForm from "./EditEnrollmentForm";
import ViewEnrollmentDetails from "./ViewEnrollmentDetails";
import DeleteEnrollmentConfirm from "./DeleteEnrollmentConfirm";
import {
  Search,
  ClipboardList,
  RefreshCw,
  Plus,
  Pencil,
  Eye,
  Trash2,
} from "lucide-react";

interface Student {
  id: number;
  student_code: string;
  first_name: string;
  last_name: string;
}

interface CourseOffering {
  id: number;
  offering_code: string;
  section_name: string;
  course?: {
    course_code: string;
    name: string;
  };
}

interface Enrollment {
  id: number;
  student_id: number;
  course_offering_id: number;
  enrollment_date: string;
  status: string;
  midterm_score: number | null;
  final_score: number | null;
  total_score: number | null;
  letter_grade: string | null;
  grade_point: number | null;

  student?: Student;

  courseOffering?: CourseOffering;
  course_offering?: CourseOffering;
}

interface EnrollmentApiResponse {
  success: boolean;
  message: string;
  data: Enrollment[];
}

const API_URL = `${import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api")}/enrollments`;

export default function Enrollments() {
  const { t } = useLanguage();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingEnrollmentId, setEditingEnrollmentId] = useState<number | null>(
    null,
  );
  const [viewingEnrollmentId, setViewingEnrollmentId] = useState<number | null>(
    null,
  );

  const [deletingEnrollment, setDeletingEnrollment] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const fetchEnrollments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: {
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const result: EnrollmentApiResponse = await response.json();

      if (!result.success) {
        throw new Error(result.message || "Failed to retrieve enrollments.");
      }

      setEnrollments(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to connect to the server.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(() => fetchEnrollments());
  }, []);

  const getStudentName = (enrollment: Enrollment) => {
    if (!enrollment.student) return "Unknown Student";

    return `${enrollment.student.first_name} ${enrollment.student.last_name}`;
  };

  const getOffering = (enrollment: Enrollment) => {
    return enrollment.courseOffering ?? enrollment.course_offering;
  };

  const filteredEnrollments = enrollments.filter((enrollment) => {
    const studentName = getStudentName(enrollment);
    const studentCode = enrollment.student?.student_code ?? "";
    const offering = getOffering(enrollment);
    const offeringCode = offering?.offering_code ?? "";
    const courseCode = offering?.course?.course_code ?? "";
    const courseName = offering?.course?.name ?? "";

    const keyword = search.toLowerCase();

    const matchesSearch =
      studentName.toLowerCase().includes(keyword) ||
      studentCode.toLowerCase().includes(keyword) ||
      offeringCode.toLowerCase().includes(keyword) ||
      courseCode.toLowerCase().includes(keyword) ||
      courseName.toLowerCase().includes(keyword);

    const matchesStatus =
      statusFilter === "all" || enrollment.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "enrolled":
        return "bg-emerald-100 text-emerald-700";
      case "completed":
        return "bg-blue-100 text-blue-700";
      case "dropped":
        return "bg-amber-100 text-amber-700";
      case "failed":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const enrolledCount = enrollments.filter(
    (item) => item.status === "enrolled",
  ).length;

  const completedCount = enrollments.filter(
    (item) => item.status === "completed",
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t("enrollments_title")}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {t("enrollments_subtitle")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchEnrollments}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            {t("refresh")}
          </button>

          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <Plus size={18} />
            {t("add_enrollment")}
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <ClipboardList size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Enrollments</p>
              <h2 className="text-2xl font-bold text-slate-800">
                {loading ? "..." : enrollments.length.toLocaleString()}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-emerald-100 p-3 text-emerald-600">
              <ClipboardList size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Enrolled</p>
              <h2 className="text-2xl font-bold text-slate-800">
                {loading ? "..." : enrolledCount.toLocaleString()}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
              <ClipboardList size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Completed</p>
              <h2 className="text-2xl font-bold text-slate-800">
                {loading ? "..." : completedCount.toLocaleString()}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* Enrollment Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Search and Filter */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5">
          <div className="flex w-full max-w-md items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5">
            <Search size={18} className="text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student, course or offering..."
              className="w-full text-sm outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="all">All Statuses</option>
            <option value="enrolled">Enrolled</option>
            <option value="completed">Completed</option>
            <option value="dropped">Dropped</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        {/* Loading */}
        {loading && (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading enrollments...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="p-10 text-center">
            <p className="mb-4 text-sm text-red-600">{error}</p>

            <button
              onClick={fetchEnrollments}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Table */}
        {!loading && !error && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Student ID</th>
                  <th className="px-6 py-4">Student Name</th>
                  <th className="px-6 py-4">Course</th>
                  <th className="px-6 py-4">Offering</th>
                  <th className="px-6 py-4">Enrollment Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredEnrollments.map((enrollment) => {
                  const offering = getOffering(enrollment);

                  return (
                    <tr
                      key={enrollment.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-6 py-4 font-medium text-blue-600">
                        {enrollment.student?.student_code ?? "—"}
                      </td>

                      <td className="px-6 py-4 font-medium text-slate-800">
                        {getStudentName(enrollment)}
                      </td>

                      <td className="px-6 py-4">
                        <p className="font-medium text-slate-700">
                          {offering?.course?.course_code ?? "—"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {offering?.course?.name ?? "—"}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {offering?.offering_code ?? "—"}
                        <p className="mt-1 text-xs text-slate-400">
                          Section {offering?.section_name ?? "—"}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {enrollment.enrollment_date?.slice(0, 10) ?? "—"}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusStyle(enrollment.status)}`}
                        >
                          {enrollment.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() =>
                              setViewingEnrollmentId(enrollment.id)
                            }
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                          >
                            <Eye size={14} />
                            View
                          </button>

                          <button
                            onClick={() =>
                              setEditingEnrollmentId(enrollment.id)
                            }
                            className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-medium text-blue-600 transition hover:bg-blue-50"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setDeletingEnrollment({
                                id: enrollment.id,
                                name: getStudentName(enrollment),
                              })
                            }
                            className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredEnrollments.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-12 text-center text-slate-500"
                    >
                      {search || statusFilter !== "all"
                        ? "No enrollments match your search or filter."
                        : "No enrollments found in the database."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Enrollment Form */}
      {showAddForm && (
        <AddEnrollmentForm
          onClose={() => setShowAddForm(false)}
          onCreated={fetchEnrollments}
        />
      )}

      {/* Edit Enrollment Form */}
      {editingEnrollmentId !== null && (
        <EditEnrollmentForm
          enrollmentId={editingEnrollmentId}
          onClose={() => setEditingEnrollmentId(null)}
          onUpdated={fetchEnrollments}
        />
      )}

      {/* View Enrollment Details */}
      {viewingEnrollmentId !== null && (
        <ViewEnrollmentDetails
          enrollmentId={viewingEnrollmentId}
          onClose={() => setViewingEnrollmentId(null)}
        />
      )}

      {/* Delete Enrollment */}
      {deletingEnrollment !== null && (
        <DeleteEnrollmentConfirm
          enrollmentId={deletingEnrollment.id}
          studentName={deletingEnrollment.name}
          onClose={() => setDeletingEnrollment(null)}
          onDeleted={fetchEnrollments}
        />
      )}
    </div>
  );
}
