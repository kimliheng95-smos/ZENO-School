
import { useEffect, useState } from "react";
import { X, UserPlus } from "lucide-react";

interface UniversityClass {
  id: number;
  name: string;
  code: string;
}

interface ClassApiResponse {
  success: boolean;
  message: string;
  data: UniversityClass[];
}

interface AddStudentFormProps {
  onClose: () => void;
  onCreated: () => void;
}

export default function AddStudentForm({
  onClose,
  onCreated,
}: AddStudentFormProps) {
  const [classes, setClasses] = useState<UniversityClass[]>([]);
  const [loadingClasses, setLoadingClasses] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    student_code: "",
    first_name: "",
    last_name: "",
    first_name_kh: "",
    last_name_kh: "",
    gender: "male",
    date_of_birth: "",
    email: "",
    phone: "",
    address: "",
    class_id: "",
    enrollment_date: "",
    status: "active",
  });

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api")}/classes`
        );

        if (!response.ok) {
          throw new Error("Unable to load classes.");
        }

        const result: ClassApiResponse = await response.json();

        if (!result.success) {
          throw new Error(result.message);
        }

        setClasses(result.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load classes."
        );
      } finally {
        setLoadingClasses(false);
      }
    };

    fetchClasses();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setError("");

    try {
      setSubmitting(true);

      const payload = {
        ...form,
        class_id: Number(form.class_id),
        first_name_kh: form.first_name_kh || null,
        last_name_kh: form.last_name_kh || null,
        date_of_birth: form.date_of_birth || null,
        email: form.email || null,
        phone: form.phone || null,
        address: form.address || null,
      };

      const response = await fetch(
        `${import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api")}/students`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        if (result.errors) {
          const messages = Object.values(result.errors).flat();
          throw new Error(messages.join("\n"));
        }

        throw new Error(result.message || "Failed to create student.");
      }

      onCreated();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl">

        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
              <UserPlus size={22} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Add New Student
              </h2>
              <p className="text-sm text-slate-500">
                Enter student information below.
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

        <form onSubmit={handleSubmit} className="space-y-5 p-5">

          <div>
            <h3 className="mb-3 font-semibold text-slate-800">
              Personal Information
            </h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>Student Code *</label>
                <input
                  name="student_code"
                  value={form.student_code}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="STU-2026-0002"
                  maxLength={30}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Gender *</label>
                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>First Name *</label>
                <input
                  name="first_name"
                  value={form.first_name}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Last Name *</label>
                <input
                  name="last_name"
                  value={form.last_name}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>First Name (Khmer)</label>
                <input
                  name="first_name_kh"
                  value={form.first_name_kh}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Last Name (Khmer)</label>
                <input
                  name="last_name_kh"
                  value={form.last_name_kh}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Date of Birth</label>
                <input
                  type="date"
                  name="date_of_birth"
                  value={form.date_of_birth}
                  onChange={handleChange}
                  max={new Date().toISOString().split("T")[0]}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Email</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Phone</label>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Enrollment Date *</label>
                <input
                  type="date"
                  name="enrollment_date"
                  value={form.enrollment_date}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>
            </div>

            <div className="mt-4">
              <label className={labelClass}>Address</label>
              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                className={inputClass}
                rows={2}
              />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5">
            <h3 className="mb-3 font-semibold text-slate-800">
              Academic Information
            </h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>Class *</label>
                <select
                  name="class_id"
                  value={form.class_id}
                  onChange={handleChange}
                  className={inputClass}
                  required
                  disabled={loadingClasses || classes.length === 0}
                >
                  <option value="">
                    {loadingClasses ? "Loading classes..." : "Select class"}
                  </option>

                  {classes.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item.code})
                    </option>
                  ))}
                </select>

                {!loadingClasses && classes.length === 0 && (
                  <p className="mt-1 text-xs text-red-600">
                    No classes available. Create a class first.
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>Status *</label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="graduated">Graduated</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>
          </div>

          {error && (
            <div className="whitespace-pre-line rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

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
              disabled={submitting || loadingClasses || classes.length === 0}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <UserPlus size={17} />
              {submitting ? "Saving..." : "Save Student"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
