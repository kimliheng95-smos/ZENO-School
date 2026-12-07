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
  School,
  CalendarDays,
  Clock,
} from "lucide-react";

import AddCourseOfferingForm from "./AddCourseOfferingForm";
import EditCourseOfferingForm from "./EditCourseOfferingForm";
import ViewCourseOfferingDetails from "./ViewCourseOfferingDetails";
import DeleteCourseOfferingConfirm from "./DeleteCourseOfferingConfirm";

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

interface Course {
  id: number;
  course_code: string;
  name: string;
}

interface UniversityClass {
  id: number;
  name: string;
  code: string;
}

interface Teacher {
  id: number;
  teacher_code: string;
  first_name: string;
  last_name: string;
}

interface Semester {
  id: number;
  name: string;
  semester_number: number | null;
}

interface CourseOffering {
  id: number;
  course_id: number;
  class_id: number;
  teacher_id: number;
  semester_id: number;
  offering_code: string;
  section_name: string;
  capacity: number;
  room: string | null;
  status: "scheduled" | "ongoing" | "completed" | "cancelled";
  course?: Course;
  studentClass?: UniversityClass;
  student_class?: UniversityClass;
  teacher?: Teacher;
  semester?: Semester;
  created_at: string;
  updated_at: string;
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: CourseOffering[];
}

type ModalType = "add" | "view" | "edit" | "delete" | null;

export default function CourseOfferings() {
  const { t } = useLanguage();
  const [offerings, setOfferings] = useState<CourseOffering[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modal, setModal] = useState<ModalType>(null);
  const [selectedOffering, setSelectedOffering] =
    useState<CourseOffering | null>(null);

  const fetchOfferings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/course-offerings`, {
        headers: {
          Accept: "application/json",
        },
      });

      const result: ApiResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to retrieve course offerings.",
        );
      }

      setOfferings(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to connect to the server.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => fetchOfferings());
  }, [fetchOfferings]);

  const openModal = (
    type: ModalType,
    offering: CourseOffering | null = null,
  ) => {
    setSelectedOffering(offering);
    setModal(type);
  };

  const closeModal = () => {
    setModal(null);
    setSelectedOffering(null);
  };

  const handleSuccess = () => {
    fetchOfferings();
  };

  const filteredOfferings = offerings.filter((offering) => {
    const searchValue = search.toLowerCase();

    const classInfo = offering.studentClass || offering.student_class;

    const teacherName = offering.teacher
      ? `${offering.teacher.first_name} ${offering.teacher.last_name}`
      : "";

    const matchesSearch =
      offering.offering_code.toLowerCase().includes(searchValue) ||
      offering.section_name.toLowerCase().includes(searchValue) ||
      (offering.course?.name ?? "").toLowerCase().includes(searchValue) ||
      (offering.course?.course_code ?? "")
        .toLowerCase()
        .includes(searchValue) ||
      (classInfo?.name ?? "").toLowerCase().includes(searchValue) ||
      (classInfo?.code ?? "").toLowerCase().includes(searchValue) ||
      teacherName.toLowerCase().includes(searchValue);

    const matchesStatus =
      statusFilter === "all" || offering.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalOfferings = offerings.length;

  const scheduledCount = offerings.filter(
    (item) => item.status === "scheduled",
  ).length;

  const ongoingCount = offerings.filter(
    (item) => item.status === "ongoing",
  ).length;

  const completedCount = offerings.filter(
    (item) => item.status === "completed",
  ).length;

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "scheduled":
        return "bg-blue-100 text-blue-700";
      case "ongoing":
        return "bg-green-100 text-green-700";
      case "completed":
        return "bg-purple-100 text-purple-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  const formatStatus = (status: string) =>
    status.charAt(0).toUpperCase() + status.slice(1);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            {t("offerings_title")}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {t("offerings_subtitle")}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={fetchOfferings}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            {t("refresh")}
          </button>

          <button
            type="button"
            onClick={() => openModal("add")}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            {t("add_offering")}
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Offerings</p>
              <h3 className="mt-2 text-2xl font-bold text-slate-800">
                {totalOfferings}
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
              <p className="text-sm text-slate-500">Scheduled</p>
              <h3 className="mt-2 text-2xl font-bold text-blue-600">
                {scheduledCount}
              </h3>
            </div>
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <CalendarDays size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Ongoing</p>
              <h3 className="mt-2 text-2xl font-bold text-green-600">
                {ongoingCount}
              </h3>
            </div>
            <div className="rounded-xl bg-green-100 p-3 text-green-600">
              <Clock size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Completed</p>
              <h3 className="mt-2 text-2xl font-bold text-purple-600">
                {completedCount}
              </h3>
            </div>
            <div className="rounded-xl bg-purple-100 p-3 text-purple-600">
              <BookOpen size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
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
              placeholder="Search course, class, teacher or code..."
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">All Status</option>
            <option value="scheduled">Scheduled</option>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {error && (
          <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            <p>{error}</p>
            <button
              type="button"
              onClick={fetchOfferings}
              className="mt-2 font-semibold underline"
            >
              Try Again
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1150px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Offering</th>
                <th className="px-5 py-4 font-semibold">Course</th>
                <th className="px-5 py-4 font-semibold">Class</th>
                <th className="px-5 py-4 font-semibold">Teacher</th>
                <th className="px-5 py-4 font-semibold">Semester</th>
                <th className="px-5 py-4 font-semibold">Capacity</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-12 text-center text-slate-500"
                  >
                    Loading course offerings...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-10 text-center text-slate-400"
                  >
                    Unable to load course offerings.
                  </td>
                </tr>
              ) : filteredOfferings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center">
                    <BookOpen
                      size={32}
                      className="mx-auto mb-2 text-slate-300"
                    />
                    <p className="font-medium text-slate-600">
                      No course offerings found
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredOfferings.map((offering) => {
                  const classInfo =
                    offering.studentClass || offering.student_class;

                  const teacherName = offering.teacher
                    ? `${offering.teacher.first_name} ${offering.teacher.last_name}`
                    : "N/A";

                  return (
                    <tr
                      key={offering.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {offering.offering_code}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Section {offering.section_name}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <BookOpen size={17} className="text-slate-400" />
                          <div>
                            <p className="font-medium text-slate-700">
                              {offering.course?.name || "N/A"}
                            </p>
                            <p className="text-xs text-slate-400">
                              {offering.course?.course_code || ""}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <School size={17} className="text-slate-400" />
                          <div>
                            <p className="font-medium text-slate-700">
                              {classInfo?.name || "N/A"}
                            </p>
                            <p className="text-xs text-slate-400">
                              {classInfo?.code || ""}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <GraduationCap size={17} className="text-slate-400" />
                          <div>
                            <p className="font-medium text-slate-700">
                              {teacherName}
                            </p>
                            <p className="text-xs text-slate-400">
                              {offering.teacher?.teacher_code || ""}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-700">
                          {offering.semester?.name || "N/A"}
                        </p>
                        {offering.semester?.semester_number != null && (
                          <p className="text-xs text-slate-400">
                            Semester {offering.semester.semester_number}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-semibold text-slate-700">
                          {offering.capacity}
                        </span>
                        <span className="ml-1 text-xs text-slate-400">
                          Students
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                            offering.status,
                          )}`}
                        >
                          {formatStatus(offering.status)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            title="View Offering"
                            onClick={() => openModal("view", offering)}
                            className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            type="button"
                            title="Edit Offering"
                            onClick={() => openModal("edit", offering)}
                            className="rounded-lg p-2 text-amber-600 hover:bg-amber-50"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            title="Delete Offering"
                            onClick={() => openModal("delete", offering)}
                            className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col justify-between gap-2 border-t border-slate-200 px-5 py-4 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            Showing {filteredOfferings.length} of {totalOfferings} offerings
          </p>
        </div>
      </div>

      {/* Modals */}
      {modal === "add" && (
        <AddCourseOfferingForm onClose={closeModal} onSuccess={handleSuccess} />
      )}

      {modal === "view" && selectedOffering && (
        <ViewCourseOfferingDetails
          offering={selectedOffering}
          onClose={closeModal}
        />
      )}

      {modal === "edit" && selectedOffering && (
        <EditCourseOfferingForm
          offering={selectedOffering}
          onClose={closeModal}
          onSuccess={handleSuccess}
        />
      )}

      {modal === "delete" && selectedOffering && (
        <DeleteCourseOfferingConfirm
          offering={selectedOffering}
          onClose={closeModal}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
}
