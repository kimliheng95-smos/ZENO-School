import { useEffect, useState } from "react";
import { X, Save } from "lucide-react";

interface Department {
  id: number;
  name: string;
  code: string;
  is_active: boolean;
}

interface DepartmentApiResponse {
  success: boolean;
  message: string;
  data: Department[];
}

interface Major {
  id: number;
  department_id: number;
  name: string;
  code: string;
  description: string | null;
  duration_years: number;
  is_active: boolean;
}

interface MajorApiResponse {
  success: boolean;
  message: string;
  data: Major;
}

interface EditMajorFormProps {
  majorId: number;
  onClose: () => void;
  onUpdated: () => void;
}

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

export default function EditMajorForm({
  majorId,
  onClose,
  onUpdated,
}: EditMajorFormProps) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    department_id: "",
    name: "",
    code: "",
    description: "",
    duration_years: "4",
    is_active: "true",
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [majorResponse, departmentResponse] = await Promise.all([
          fetch(`${API_URL}/majors/${majorId}`, {
            headers: { Accept: "application/json" },
          }),
          fetch(`${API_URL}/departments`, {
            headers: { Accept: "application/json" },
          }),
        ]);

        if (!majorResponse.ok) {
          throw new Error("Unable to load major information.");
        }

        if (!departmentResponse.ok) {
          throw new Error("Unable to load departments.");
        }

        const majorResult: MajorApiResponse = await majorResponse.json();

        const departmentResult: DepartmentApiResponse =
          await departmentResponse.json();

        if (!majorResult.success) {
          throw new Error(majorResult.message);
        }

        if (!departmentResult.success) {
          throw new Error(departmentResult.message);
        }

        const major = majorResult.data;

        setDepartments(departmentResult.data);

        setForm({
          department_id: String(major.department_id),
          name: major.name ?? "",
          code: major.code ?? "",
          description: major.description ?? "",
          duration_years: String(major.duration_years ?? 4),
          is_active: major.is_active ? "true" : "false",
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load major information.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [majorId]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    try {
      setSubmitting(true);

      const payload = {
        ...form,
        department_id: Number(form.department_id),
        duration_years: Number(form.duration_years),
        description: form.description || null,
        is_active: form.is_active === "true",
      };

      const response = await fetch(`${API_URL}/majors/${majorId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        if (result.errors) {
          const messages = Object.values(result.errors).flat();
          throw new Error(messages.join("\n"));
        }

        throw new Error(result.message || "Failed to update major.");
      }

      onUpdated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Edit Major</h2>

            <p className="text-sm text-slate-500">Update major information.</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading major information...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 p-5">
            {/* Major Information */}
            <div>
              <h3 className="mb-3 font-semibold text-slate-800">
                Major Information
              </h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Department */}
                <div className="md:col-span-2">
                  <label className={labelClass}>Department *</label>

                  <select
                    name="department_id"
                    value={form.department_id}
                    onChange={handleChange}
                    className={inputClass}
                    required
                    disabled={departments.length === 0}
                  >
                    <option value="">Select department</option>

                    {departments.map((department) => (
                      <option key={department.id} value={department.id}>
                        {department.name} ({department.code})
                        {!department.is_active ? " - Inactive" : ""}
                      </option>
                    ))}
                  </select>

                  {departments.length === 0 && (
                    <p className="mt-1 text-xs text-red-600">
                      No departments available.
                    </p>
                  )}
                </div>

                {/* Major Name */}
                <div>
                  <label className={labelClass}>Major Name *</label>

                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    className={inputClass}
                    maxLength={150}
                    required
                  />
                </div>

                {/* Major Code */}
                <div>
                  <label className={labelClass}>Major Code *</label>

                  <input
                    name="code"
                    value={form.code}
                    onChange={handleChange}
                    className={inputClass}
                    maxLength={30}
                    required
                  />
                </div>

                {/* Duration */}
                <div>
                  <label className={labelClass}>Duration (Years) *</label>

                  <input
                    type="number"
                    name="duration_years"
                    value={form.duration_years}
                    onChange={handleChange}
                    className={inputClass}
                    min={1}
                    max={255}
                    required
                  />
                </div>
              </div>

              {/* Description */}
              <div className="mt-4">
                <label className={labelClass}>Description</label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  className={inputClass}
                  rows={3}
                />
              </div>
            </div>

            {/* Status */}
            <div className="border-t border-slate-200 pt-5">
              <h3 className="mb-3 font-semibold text-slate-800">
                Major Status
              </h3>

              <div>
                <label className={labelClass}>Status *</label>

                <select
                  name="is_active"
                  value={form.is_active}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="whitespace-pre-line rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {/* Buttons */}
            <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting || departments.length === 0}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save size={17} />
                {submitting ? "Updating..." : "Update Major"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
