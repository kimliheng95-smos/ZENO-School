import { useEffect, useState } from "react";
import { useLanguage } from "../../contexts/LanguageContext";
import AddMajorForm from "./AddMajorForm";
import EditMajorForm from "./EditMajorForm";
import ViewMajorDetails from "./ViewMajorDetails";
import DeleteMajorConfirm from "./DeleteMajorConfirm";
import {
  Search,
  GraduationCap,
  RefreshCw,
  Plus,
  Pencil,
  Eye,
  Trash2,
} from "lucide-react";

interface Department {
  id: number;
  name: string;
  code: string;
}

interface Major {
  id: number;
  department_id: number;
  name: string;
  code: string;
  description: string | null;
  duration_years: number;
  is_active: boolean;
  department?: Department | null;
}

interface MajorApiResponse {
  success: boolean;
  message: string;
  data: Major[];
}

interface DepartmentApiResponse {
  success: boolean;
  message: string;
  data: Department[];
}

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

export default function Majors() {
  const { t } = useLanguage();
  const [majors, setMajors] = useState<Major[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAddForm, setShowAddForm] = useState(false);

  const [editingMajorId, setEditingMajorId] = useState<number | null>(null);

  const [viewingMajorId, setViewingMajorId] = useState<number | null>(null);

  const [deletingMajor, setDeletingMajor] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const fetchMajors = async () => {
    try {
      setLoading(true);
      setError("");

      const [majorResponse, departmentResponse] = await Promise.all([
        fetch(`${API_URL}/majors`, {
          headers: {
            Accept: "application/json",
          },
        }),
        fetch(`${API_URL}/departments`, {
          headers: {
            Accept: "application/json",
          },
        }),
      ]);

      if (!majorResponse.ok) {
        throw new Error(`Major HTTP Error: ${majorResponse.status}`);
      }

      if (!departmentResponse.ok) {
        throw new Error(`Department HTTP Error: ${departmentResponse.status}`);
      }

      const majorResult: MajorApiResponse = await majorResponse.json();

      const departmentResult: DepartmentApiResponse =
        await departmentResponse.json();

      if (!majorResult.success) {
        throw new Error(majorResult.message || "Failed to retrieve majors.");
      }

      if (!departmentResult.success) {
        throw new Error(
          departmentResult.message || "Failed to retrieve departments.",
        );
      }

      setMajors(majorResult.data);
      setDepartments(departmentResult.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to connect to the server.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(() => fetchMajors());
  }, []);

  const getDepartmentName = (departmentId: number) => {
    const department = departments.find((item) => item.id === departmentId);

    return department ? `${department.name} (${department.code})` : "—";
  };

  const filteredMajors = majors.filter((major) => {
    const keyword = search.toLowerCase();

    const departmentName = getDepartmentName(major.department_id);

    return (
      major.name.toLowerCase().includes(keyword) ||
      major.code.toLowerCase().includes(keyword) ||
      (major.description ?? "").toLowerCase().includes(keyword) ||
      departmentName.toLowerCase().includes(keyword)
    );
  });

  const activeMajors = majors.filter((major) => major.is_active).length;

  const inactiveMajors = majors.length - activeMajors;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t("majors_title")}</h1>

          <p className="mt-1 text-sm text-slate-500">
            {t("majors_subtitle")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchMajors}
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
            {t("add_major")}
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Total Majors */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <GraduationCap size={25} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Total Majors</p>

              <h2 className="text-2xl font-bold text-slate-800">
                {loading ? "..." : majors.length.toLocaleString()}
              </h2>
            </div>
          </div>
        </div>

        {/* Active Majors */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-emerald-100 p-3 text-emerald-600">
              <GraduationCap size={25} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Active Majors</p>

              <h2 className="text-2xl font-bold text-slate-800">
                {loading ? "..." : activeMajors.toLocaleString()}
              </h2>
            </div>
          </div>
        </div>

        {/* Inactive Majors */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-slate-100 p-3 text-slate-600">
              <GraduationCap size={25} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Inactive Majors</p>

              <h2 className="text-2xl font-bold text-slate-800">
                {loading ? "..." : inactiveMajors.toLocaleString()}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* Major Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Search */}
        <div className="border-b border-slate-200 p-5">
          <div className="flex max-w-md items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5">
            <Search size={18} className="text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search majors..."
              className="w-full text-sm outline-none"
            />
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading majors...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="p-10 text-center">
            <p className="mb-4 text-sm text-red-600">{error}</p>

            <button
              onClick={fetchMajors}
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
                  <th className="px-6 py-4">Major Code</th>
                  <th className="px-6 py-4">Major Name</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Duration</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredMajors.map((major) => (
                  <tr key={major.id} className="transition hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-blue-600">
                      {major.code}
                    </td>

                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-800">{major.name}</p>

                      {major.description && (
                        <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                          {major.description}
                        </p>
                      )}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {getDepartmentName(major.department_id)}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {major.duration_years} Years
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          major.is_active
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {major.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setViewingMajorId(major.id)}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                        >
                          <Eye size={14} />
                          View
                        </button>

                        <button
                          onClick={() => setEditingMajorId(major.id)}
                          className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-medium text-blue-600 transition hover:bg-blue-50"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setDeletingMajor({
                              id: major.id,
                              name: major.name,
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

                {filteredMajors.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-12 text-center text-slate-500"
                    >
                      {search
                        ? "No majors match your search."
                        : "No majors found in the database."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Major Form */}
      {showAddForm && (
        <AddMajorForm
          onClose={() => setShowAddForm(false)}
          onCreated={fetchMajors}
        />
      )}

      {/* Edit Major Form */}
      {editingMajorId !== null && (
        <EditMajorForm
          majorId={editingMajorId}
          onClose={() => setEditingMajorId(null)}
          onUpdated={fetchMajors}
        />
      )}

      {/* View Major Details */}
      {viewingMajorId !== null && (
        <ViewMajorDetails
          majorId={viewingMajorId}
          onClose={() => setViewingMajorId(null)}
        />
      )}

      {/* Delete Major Confirm */}
      {deletingMajor !== null && (
        <DeleteMajorConfirm
          majorId={deletingMajor.id}
          majorName={deletingMajor.name}
          onClose={() => setDeletingMajor(null)}
          onDeleted={fetchMajors}
        />
      )}
    </div>
  );
}
