import { useEffect, useState } from "react";
import { useLanguage } from "../../contexts/LanguageContext";
import AddDepartmentForm from "./AddDepartmentForm";
import EditDepartmentForm from "./EditDepartmentForm";
import ViewDepartmentDetails from "./ViewDepartmentDetails";
import DeleteDepartmentConfirm from "./DeleteDepartmentConfirm";
import {
  Search,
  Building2,
  RefreshCw,
  Plus,
  Pencil,
  Eye,
  Trash2,
} from "lucide-react";

interface Campus {
  id: number;
  name: string;
  code: string;
}

interface Department {
  id: number;
  campus_id: number;
  name: string;
  code: string;
  description: string | null;
  email: string | null;
  phone: string | null;
  is_active: boolean;
}

interface DepartmentApiResponse {
  success: boolean;
  message: string;
  data: Department[];
}

interface CampusApiResponse {
  success: boolean;
  message: string;
  data: Campus[];
}

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

export default function Departments() {
  const { t } = useLanguage();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingDepartmentId, setEditingDepartmentId] = useState<number | null>(
    null,
  );
  const [viewingDepartmentId, setViewingDepartmentId] = useState<number | null>(
    null,
  );

  const [deletingDepartment, setDeletingDepartment] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      setError("");

      const [departmentResponse, campusResponse] = await Promise.all([
        fetch(`${API_URL}/departments`, {
          headers: {
            Accept: "application/json",
          },
        }),
        fetch(`${API_URL}/campuses`, {
          headers: {
            Accept: "application/json",
          },
        }),
      ]);

      if (!departmentResponse.ok) {
        throw new Error(`Department HTTP Error: ${departmentResponse.status}`);
      }

      if (!campusResponse.ok) {
        throw new Error(`Campus HTTP Error: ${campusResponse.status}`);
      }

      const departmentResult: DepartmentApiResponse =
        await departmentResponse.json();

      const campusResult: CampusApiResponse = await campusResponse.json();

      if (!departmentResult.success) {
        throw new Error(
          departmentResult.message || "Failed to retrieve departments.",
        );
      }

      if (!campusResult.success) {
        throw new Error(campusResult.message || "Failed to retrieve campuses.");
      }

      setDepartments(departmentResult.data);
      setCampuses(campusResult.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to connect to the server.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(() => fetchDepartments());
  }, []);

  const getCampusName = (campusId: number) => {
    const campus = campuses.find((item) => item.id === campusId);

    return campus ? `${campus.name} (${campus.code})` : "—";
  };

  const filteredDepartments = departments.filter((department) => {
    const keyword = search.toLowerCase();

    const campusName = getCampusName(department.campus_id);

    return (
      department.name.toLowerCase().includes(keyword) ||
      department.code.toLowerCase().includes(keyword) ||
      (department.email ?? "").toLowerCase().includes(keyword) ||
      (department.phone ?? "").toLowerCase().includes(keyword) ||
      campusName.toLowerCase().includes(keyword)
    );
  });

  const activeDepartments = departments.filter(
    (department) => department.is_active,
  ).length;

  const inactiveDepartments = departments.length - activeDepartments;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t("departments_title")}</h1>

          <p className="mt-1 text-sm text-slate-500">
            {t("departments_subtitle")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchDepartments}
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
            {t("add_department")}
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <Building2 size={25} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Total Departments</p>

              <h2 className="text-2xl font-bold text-slate-800">
                {loading ? "..." : departments.length.toLocaleString()}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-emerald-100 p-3 text-emerald-600">
              <Building2 size={25} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Active Departments</p>

              <h2 className="text-2xl font-bold text-slate-800">
                {loading ? "..." : activeDepartments.toLocaleString()}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-slate-100 p-3 text-slate-600">
              <Building2 size={25} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Inactive Departments</p>

              <h2 className="text-2xl font-bold text-slate-800">
                {loading ? "..." : inactiveDepartments.toLocaleString()}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* Department Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Search */}
        <div className="border-b border-slate-200 p-5">
          <div className="flex max-w-md items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5">
            <Search size={18} className="text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search departments..."
              className="w-full text-sm outline-none"
            />
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading departments...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="p-10 text-center">
            <p className="mb-4 text-sm text-red-600">{error}</p>

            <button
              onClick={fetchDepartments}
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
                  <th className="px-6 py-4">Department Code</th>
                  <th className="px-6 py-4">Department Name</th>
                  <th className="px-6 py-4">Campus</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Phone</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredDepartments.map((department) => (
                  <tr
                    key={department.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4 font-medium text-blue-600">
                      {department.code}
                    </td>

                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-800">
                        {department.name}
                      </p>

                      {department.description && (
                        <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                          {department.description}
                        </p>
                      )}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {getCampusName(department.campus_id)}
                    </td>

                    <td className="px-6 py-4 text-slate-500">
                      {department.email || "—"}
                    </td>

                    <td className="px-6 py-4 text-slate-500">
                      {department.phone || "—"}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          department.is_active
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {department.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setViewingDepartmentId(department.id)}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                        >
                          <Eye size={14} />
                          View
                        </button>

                        <button
                          onClick={() => setEditingDepartmentId(department.id)}
                          className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-medium text-blue-600 transition hover:bg-blue-50"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setDeletingDepartment({
                              id: department.id,
                              name: department.name,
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

                {filteredDepartments.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-12 text-center text-slate-500"
                    >
                      {search
                        ? "No departments match your search."
                        : "No departments found in the database."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Department Form */}
      {showAddForm && (
        <AddDepartmentForm
          onClose={() => setShowAddForm(false)}
          onCreated={fetchDepartments}
        />
      )}

      {/* Edit Department Form */}
      {editingDepartmentId !== null && (
        <EditDepartmentForm
          departmentId={editingDepartmentId}
          onClose={() => setEditingDepartmentId(null)}
          onUpdated={fetchDepartments}
        />
      )}

      {/* View Department Details */}
      {viewingDepartmentId !== null && (
        <ViewDepartmentDetails
          departmentId={viewingDepartmentId}
          onClose={() => setViewingDepartmentId(null)}
        />
      )}

      {/* Delete Department Confirm */}
      {deletingDepartment !== null && (
        <DeleteDepartmentConfirm
          departmentId={deletingDepartment.id}
          departmentName={deletingDepartment.name}
          onClose={() => setDeletingDepartment(null)}
          onDeleted={fetchDepartments}
        />
      )}
    </div>
  );
}
