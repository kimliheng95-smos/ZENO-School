import { useEffect, useState } from "react";
import { useLanguage } from "../../contexts/LanguageContext";
import AddSemesterForm from "./AddSemesterForm";
import EditSemesterForm from "./EditSemesterForm";
import ViewSemesterDetails from "./ViewSemesterDetails";
import DeleteSemesterConfirm from "./DeleteSemesterConfirm";
import {
  Search,
  CalendarDays,
  RefreshCw,
  Plus,
  Pencil,
  Eye,
  Trash2,
  CheckCircle2,
} from "lucide-react";

interface Semester {
  id: number;
  academic_year_id: number;
  name: string;
  semester_number: number;
  start_date: string;
  end_date: string;
  is_current: boolean;
  is_active: boolean;
  academic_year?: {
    id: number;
    name: string;
  };
}

interface SemesterApiResponse {
  success: boolean;
  message: string;
  data: Semester[];
}

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

export default function Semesters() {
  const { t } = useLanguage();
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAddForm, setShowAddForm] = useState(false);

  const [editingSemesterId, setEditingSemesterId] = useState<number | null>(
    null,
  );

  const [viewingSemesterId, setViewingSemesterId] = useState<number | null>(
    null,
  );

  const [deletingSemester, setDeletingSemester] = useState<{
    id: number;
    name: string;
  } | null>(null);

  // Fetch Semesters
  const fetchSemesters = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/semesters`, {
        headers: {
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const result: SemesterApiResponse = await response.json();

      if (!result.success) {
        throw new Error(result.message || "Failed to retrieve semesters.");
      }

      setSemesters(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to connect to the server.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(() => fetchSemesters());
  }, []);

  // Format Date
  const formatDate = (date: string) => {
    if (!date) return "—";

    return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(
      "en-GB",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      },
    );
  };

  // Search
  const filteredSemesters = semesters.filter((semester) => {
    const keyword = search.toLowerCase();

    return (
      semester.name.toLowerCase().includes(keyword) ||
      semester.academic_year?.name.toLowerCase().includes(keyword) ||
      String(semester.semester_number).includes(keyword) ||
      formatDate(semester.start_date).toLowerCase().includes(keyword) ||
      formatDate(semester.end_date).toLowerCase().includes(keyword)
    );
  });

  // Summary
  const currentSemesters = semesters.filter(
    (semester) => semester.is_current,
  ).length;

  const activeSemesters = semesters.filter(
    (semester) => semester.is_active,
  ).length;

  const inactiveSemesters = semesters.length - activeSemesters;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t("semesters_title")}</h1>

          <p className="mt-1 text-sm text-slate-500">
            {t("semesters_subtitle")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchSemesters}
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
            {t("add_semester")}
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Total */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <CalendarDays size={25} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Total Semesters</p>
              <h2 className="text-2xl font-bold text-slate-800">
                {loading ? "..." : semesters.length.toLocaleString()}
              </h2>
            </div>
          </div>
        </div>

        {/* Current */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <CheckCircle2 size={25} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Current Semesters</p>
              <h2 className="text-2xl font-bold text-slate-800">
                {loading ? "..." : currentSemesters.toLocaleString()}
              </h2>
            </div>
          </div>
        </div>

        {/* Active */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-emerald-100 p-3 text-emerald-600">
              <CalendarDays size={25} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Active Semesters</p>
              <h2 className="text-2xl font-bold text-slate-800">
                {loading ? "..." : activeSemesters.toLocaleString()}
              </h2>
            </div>
          </div>
        </div>

        {/* Inactive */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-slate-100 p-3 text-slate-600">
              <CalendarDays size={25} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Inactive Semesters</p>
              <h2 className="text-2xl font-bold text-slate-800">
                {loading ? "..." : inactiveSemesters.toLocaleString()}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* Semesters Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Search */}
        <div className="border-b border-slate-200 p-5">
          <div className="flex max-w-md items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5">
            <Search size={18} className="text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search semesters..."
              className="w-full text-sm outline-none"
            />
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading semesters...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="p-10 text-center">
            <p className="mb-4 text-sm text-red-600">{error}</p>

            <button
              onClick={fetchSemesters}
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
                  <th className="px-6 py-4">Semester</th>
                  <th className="px-6 py-4">Academic Year</th>
                  <th className="px-6 py-4">Start Date</th>
                  <th className="px-6 py-4">End Date</th>
                  <th className="px-6 py-4">Current</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredSemesters.map((semester) => (
                  <tr
                    key={semester.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">
                        {semester.name}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        ID: #{semester.id} · Number: {semester.semester_number}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {semester.academic_year?.name ?? "—"}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {formatDate(semester.start_date)}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {formatDate(semester.end_date)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          semester.is_current
                            ? "bg-blue-100 text-blue-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {semester.is_current ? "Current" : "No"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          semester.is_active
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {semester.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setViewingSemesterId(semester.id)}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                        >
                          <Eye size={14} />
                          View
                        </button>

                        <button
                          onClick={() => setEditingSemesterId(semester.id)}
                          className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-medium text-blue-600 transition hover:bg-blue-50"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setDeletingSemester({
                              id: semester.id,
                              name: semester.name,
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

                {filteredSemesters.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-12 text-center text-slate-500"
                    >
                      {search
                        ? "No semesters match your search."
                        : "No semesters found in the database."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Semester */}
      {showAddForm && (
        <AddSemesterForm
          onClose={() => setShowAddForm(false)}
          onCreated={fetchSemesters}
        />
      )}

      {/* Edit Semester */}
      {editingSemesterId !== null && (
        <EditSemesterForm
          semesterId={editingSemesterId}
          onClose={() => setEditingSemesterId(null)}
          onUpdated={fetchSemesters}
        />
      )}

      {/* View Semester */}
      {viewingSemesterId !== null && (
        <ViewSemesterDetails
          semesterId={viewingSemesterId}
          onClose={() => setViewingSemesterId(null)}
        />
      )}

      {/* Delete Semester */}
      {deletingSemester !== null && (
        <DeleteSemesterConfirm
          semesterId={deletingSemester.id}
          semesterName={deletingSemester.name}
          onClose={() => setDeletingSemester(null)}
          onDeleted={fetchSemesters}
        />
      )}
    </div>
  );
}
