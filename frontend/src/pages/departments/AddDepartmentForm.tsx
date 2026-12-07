import { useEffect, useState } from "react";
import { X, Building2 } from "lucide-react";

interface Campus {
  id: number;
  name: string;
  code: string;
  is_active: boolean;
}

interface CampusApiResponse {
  success: boolean;
  message: string;
  data: Campus[];
}

interface AddDepartmentFormProps {
  onClose: () => void;
  onCreated: () => void;
}

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

export default function AddDepartmentForm({
  onClose,
  onCreated,
}: AddDepartmentFormProps) {
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [loadingCampuses, setLoadingCampuses] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    campus_id: "",
    name: "",
    code: "",
    description: "",
    email: "",
    phone: "",
    is_active: "true",
  });

  useEffect(() => {
    const fetchCampuses = async () => {
      try {
        const response = await fetch(`${API_URL}/campuses`, {
          headers: {
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Unable to load campuses.");
        }

        const result: CampusApiResponse = await response.json();

        if (!result.success) {
          throw new Error(result.message);
        }

        const activeCampuses = result.data.filter((campus) => campus.is_active);

        setCampuses(activeCampuses);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load campuses.",
        );
      } finally {
        setLoadingCampuses(false);
      }
    };

    fetchCampuses();
  }, []);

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
        campus_id: Number(form.campus_id),
        description: form.description || null,
        email: form.email || null,
        phone: form.phone || null,
        is_active: form.is_active === "true",
      };

      const response = await fetch(`${API_URL}/departments`, {
        method: "POST",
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

        throw new Error(result.message || "Failed to create department.");
      }

      onCreated();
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
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
              <Building2 size={22} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Add New Department
              </h2>
              <p className="text-sm text-slate-500">
                Enter department information below.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          <div>
            <h3 className="mb-3 font-semibold text-slate-800">
              Department Information
            </h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Campus */}
              <div className="md:col-span-2">
                <label className={labelClass}>Campus *</label>

                <select
                  name="campus_id"
                  value={form.campus_id}
                  onChange={handleChange}
                  className={inputClass}
                  required
                  disabled={loadingCampuses || campuses.length === 0}
                >
                  <option value="">
                    {loadingCampuses ? "Loading campuses..." : "Select campus"}
                  </option>

                  {campuses.map((campus) => (
                    <option key={campus.id} value={campus.id}>
                      {campus.name} ({campus.code})
                    </option>
                  ))}
                </select>

                {!loadingCampuses && campuses.length === 0 && (
                  <p className="mt-1 text-xs text-red-600">
                    No active campuses available.
                  </p>
                )}
              </div>

              {/* Department Name */}
              <div>
                <label className={labelClass}>Department Name *</label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Information Technology"
                  maxLength={150}
                  required
                />
              </div>

              {/* Department Code */}
              <div>
                <label className={labelClass}>Department Code *</label>

                <input
                  name="code"
                  value={form.code}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="IT001"
                  maxLength={30}
                  required
                />
              </div>

              {/* Email */}
              <div>
                <label className={labelClass}>Email</label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="department@university.edu"
                />
              </div>

              {/* Phone */}
              <div>
                <label className={labelClass}>Phone</label>

                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="012345678"
                  maxLength={20}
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
                placeholder="Enter department description..."
              />
            </div>
          </div>

          {/* Status */}
          <div className="border-t border-slate-200 pt-5">
            <h3 className="mb-3 font-semibold text-slate-800">
              Department Status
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
              disabled={submitting || loadingCampuses || campuses.length === 0}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Building2 size={17} />
              {submitting ? "Saving..." : "Save Department"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
