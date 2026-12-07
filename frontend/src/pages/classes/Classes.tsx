import { useEffect, useState } from "react";
import { useLanguage } from "../../contexts/LanguageContext";
import AddClassForm from "./AddClassForm";
import EditClassForm from "./EditClassForm";
import ViewClassDetails from "./ViewClassDetails";
import DeleteClassConfirm from "./DeleteClassConfirm";
import {
  Search,
  GraduationCap,
  RefreshCw,
  Plus,
  Pencil,
  Eye,
  Trash2,
} from "lucide-react";

interface Major {
  id: number;
  name: string;
  code: string;
}

interface AcademicYear {
  id: number;
  name: string;
}

interface Semester {
  id: number;
  name: string;
  semester_number: number;
}

interface UniversityClass {
  id: number;
  major_id: number;
  academic_year_id: number;
  semester_id: number;
  name: string;
  code: string;
  year_level: number;
  capacity: number;
  room: string | null;
  schedule: string | null;
  is_active: boolean;
  major?: Major | null;
  academic_year?: AcademicYear | null;
  semester?: Semester | null;
}

interface ClassApiResponse {
  success: boolean;
  message: string;
  data: UniversityClass[];
}

interface MajorApiResponse {
  success: boolean;
  message: string;
  data: Major[];
}

interface AcademicYearApiResponse {
  success: boolean;
  message: string;
  data: AcademicYear[];
}

interface SemesterApiResponse {
  success: boolean;
  message: string;
  data: Semester[];
}

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

export default function Classes() {
  const { t } = useLanguage();
  const [classes, setClasses] = useState<UniversityClass[]>([]);
  const [majors, setMajors] = useState<Major[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingClassId, setEditingClassId] = useState<number | null>(null);
  const [viewingClassId, setViewingClassId] = useState<number | null>(null);

  const [deletingClass, setDeletingClass] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        classResponse,
        majorResponse,
        academicYearResponse,
        semesterResponse,
      ] = await Promise.all([
        fetch(`${API_URL}/classes`, {
          headers: { Accept: "application/json" },
        }),
        fetch(`${API_URL}/majors`, {
          headers: { Accept: "application/json" },
        }),
        fetch(`${API_URL}/academic-years`, {
          headers: { Accept: "application/json" },
        }),
        fetch(`${API_URL}/semesters`, {
          headers: { Accept: "application/json" },
        }),
      ]);

      if (!classResponse.ok) {
        throw new Error(`Class HTTP Error: ${classResponse.status}`);
      }

      if (!majorResponse.ok) {
        throw new Error(`Major HTTP Error: ${majorResponse.status}`);
      }

      if (!academicYearResponse.ok) {
        throw new Error(
          `Academic Year HTTP Error: ${academicYearResponse.status}`,
        );
      }

      if (!semesterResponse.ok) {
        throw new Error(`Semester HTTP Error: ${semesterResponse.status}`);
      }

      const classResult: ClassApiResponse = await classResponse.json();
      const majorResult: MajorApiResponse = await majorResponse.json();
      const academicYearResult: AcademicYearApiResponse =
        await academicYearResponse.json();
      const semesterResult: SemesterApiResponse = await semesterResponse.json();

      if (!classResult.success) {
        throw new Error(classResult.message || "Failed to retrieve classes.");
      }

      if (!majorResult.success) {
        throw new Error(majorResult.message || "Failed to retrieve majors.");
      }

      if (!academicYearResult.success) {
        throw new Error(
          academicYearResult.message || "Failed to retrieve academic years.",
        );
      }

      if (!semesterResult.success) {
        throw new Error(
          semesterResult.message || "Failed to retrieve semesters.",
        );
      }

      setClasses(classResult.data);
      setMajors(majorResult.data);
      setAcademicYears(academicYearResult.data);
      setSemesters(semesterResult.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to connect to the server.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(() => fetchClasses());
  }, []);

  const getMajorName = (majorId: number) => {
    const major = majors.find((item) => item.id === majorId);

    return major ? `${major.name} (${major.code})` : "—";
  };

  const getAcademicYearName = (academicYearId: number) => {
    const academicYear = academicYears.find(
      (item) => item.id === academicYearId,
    );

    return academicYear ? academicYear.name : "—";
  };

  const getSemesterName = (semesterId: number) => {
    const semester = semesters.find((item) => item.id === semesterId);

    return semester ? semester.name : "—";
  };

  const filteredClasses = classes.filter((classItem) => {
    const keyword = search.toLowerCase();

    const majorName = getMajorName(classItem.major_id);
    const academicYearName = getAcademicYearName(classItem.academic_year_id);
    const semesterName = getSemesterName(classItem.semester_id);

    return (
      classItem.name.toLowerCase().includes(keyword) ||
      classItem.code.toLowerCase().includes(keyword) ||
      majorName.toLowerCase().includes(keyword) ||
      academicYearName.toLowerCase().includes(keyword) ||
      semesterName.toLowerCase().includes(keyword) ||
      (classItem.room ?? "").toLowerCase().includes(keyword)
    );
  });

  const activeClasses = classes.filter(
    (classItem) => classItem.is_active,
  ).length;

  const inactiveClasses = classes.length - activeClasses;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t("classes_title")}</h1>

          <p className="mt-1 text-sm text-slate-500">
            {t("classes_subtitle")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchClasses}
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
            {t("add_class")}
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Total Classes */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <GraduationCap size={25} />
            </div>

            <div>
              <p className="text-sm text-slate-500">{t("total_classes")}</p>

              <h2 className="text-2xl font-bold text-slate-800">
                {loading ? "..." : classes.length.toLocaleString()}
              </h2>
            </div>
          </div>
        </div>

        {/* Active Classes */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-emerald-100 p-3 text-emerald-600">
              <GraduationCap size={25} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Active Classes</p>

              <h2 className="text-2xl font-bold text-slate-800">
                {loading ? "..." : activeClasses.toLocaleString()}
              </h2>
            </div>
          </div>
        </div>

        {/* Inactive Classes */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-slate-100 p-3 text-slate-600">
              <GraduationCap size={25} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Inactive Classes</p>

              <h2 className="text-2xl font-bold text-slate-800">
                {loading ? "..." : inactiveClasses.toLocaleString()}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* Class Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Search */}
        <div className="border-b border-slate-200 p-5">
          <div className="flex max-w-md items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5">
            <Search size={18} className="text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search classes..."
              className="w-full text-sm outline-none"
            />
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading classes...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="p-10 text-center">
            <p className="mb-4 text-sm text-red-600">{error}</p>

            <button
              onClick={fetchClasses}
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
                  <th className="px-6 py-4">Class Code</th>
                  <th className="px-6 py-4">Class Name</th>
                  <th className="px-6 py-4">Major</th>
                  <th className="px-6 py-4">Academic Year</th>
                  <th className="px-6 py-4">Semester</th>
                  <th className="px-6 py-4">Year Level</th>
                  <th className="px-6 py-4">Capacity</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredClasses.map((classItem) => (
                  <tr
                    key={classItem.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4 font-medium text-blue-600">
                      {classItem.code}
                    </td>

                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-800">
                        {classItem.name}
                      </p>

                      {classItem.room && (
                        <p className="mt-1 text-xs text-slate-500">
                          Room: {classItem.room}
                        </p>
                      )}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {getMajorName(classItem.major_id)}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {getAcademicYearName(classItem.academic_year_id)}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {getSemesterName(classItem.semester_id)}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      Year {classItem.year_level}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {classItem.capacity} Students
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          classItem.is_active
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {classItem.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setViewingClassId(classItem.id)}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                        >
                          <Eye size={14} />
                          View
                        </button>

                        <button
                          onClick={() => setEditingClassId(classItem.id)}
                          className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-medium text-blue-600 transition hover:bg-blue-50"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setDeletingClass({
                              id: classItem.id,
                              name: classItem.name,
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
                ))}

                {filteredClasses.length === 0 && (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-6 py-12 text-center text-slate-500"
                    >
                      {search
                        ? "No classes match your search."
                        : "No classes found in the database."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Class Form */}
      {showAddForm && (
        <AddClassForm
          onClose={() => setShowAddForm(false)}
          onCreated={fetchClasses}
        />
      )}

      {/* Edit Class Form */}
      {editingClassId !== null && (
        <EditClassForm
          classId={editingClassId}
          onClose={() => setEditingClassId(null)}
          onUpdated={fetchClasses}
        />
      )}

      {/* View Class Details */}
      {viewingClassId !== null && (
        <ViewClassDetails
          classId={viewingClassId}
          onClose={() => setViewingClassId(null)}
        />
      )}

      {/* Delete Class Confirm */}
      {deletingClass !== null && (
        <DeleteClassConfirm
          classId={deletingClass.id}
          className={deletingClass.name}
          onClose={() => setDeletingClass(null)}
          onDeleted={fetchClasses}
        />
      )}
    </div>
  );
}
