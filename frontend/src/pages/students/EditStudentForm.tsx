
import { useEffect, useState } from "react";
import { X, Save } from "lucide-react";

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

interface Student {
  id: number;
  student_code: string;
  first_name: string;
  last_name: string;
  first_name_kh: string | null;
  last_name_kh: string | null;
  gender: string;
  date_of_birth: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  class_id: number;
  enrollment_date: string;
  status: string;
}

interface StudentApiResponse {
  success: boolean;
  message: string;
  data: Student;
}

interface EditStudentFormProps {
  studentId: number;
  onClose: () => void;
  onUpdated: () => void;
}

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

export default function EditStudentForm({
  studentId,
  onClose,
  onUpdated,
}: EditStudentFormProps) {
  const [classes, setClasses] = useState<UniversityClass[]>([]);
  const [loading, setLoading] = useState(true);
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
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [studentResponse, classResponse] = await Promise.all([
          fetch(`${API_URL}/students/${studentId}`, {
            headers: { Accept: "application/json" },
          }),
          fetch(`${API_URL}/classes`, {
            headers: { Accept: "application/json" },
          }),
        ]);

        if (!studentResponse.ok) {
          throw new Error("Unable to load student information.");
        }

        if (!classResponse.ok) {
          throw new Error("Unable to load classes.");
        }

        const studentResult: StudentApiResponse =
          await studentResponse.json();

        const classResult: ClassApiResponse =
          await classResponse.json();

        if (!studentResult.success) {
          throw new Error(studentResult.message);
        }

        if (!classResult.success) {
          throw new Error(classResult.message);
        }

        const student = studentResult.data;

        setClasses(classResult.data);

        setForm({
          student_code: student.student_code ?? "",
          first_name: student.first_name ?? "",
          last_name: student.last_name ?? "",
          first_name_kh: student.first_name_kh ?? "",
          last_name_kh: student.last_name_kh ?? "",
          gender: student.gender ?? "male",
          date_of_birth: student.date_of_birth
            ? student.date_of_birth.slice(0, 10)
            : "",
          email: student.email ?? "",
          phone: student.phone ?? "",
          address: student.address ?? "",
          class_id: String(student.class_id ?? ""),
          enrollment_date: student.enrollment_date
            ? student.enrollment_date.slice(0, 10)
            : "",
          status: student.status ?? "active",
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load student information."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [studentId]);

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
      console.log("UPDATE PAYLOAD:", payload);
      const response = await fetch(
        `${API_URL}/students/${studentId}`,
        {
          method: "PUT",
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

        throw new Error(result.message || "Failed to update student.");
      }

      onUpdated();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass =
    "mb-1.5 block text-sm font-medium text-slate-700";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl">

        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Edit Student
            </h2>
            <p className="text-sm text-slate-500">
              Update student information.
            </p>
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
            Loading student information...
          </div>
        ) : (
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
                    disabled={classes.length === 0}
                  >
                    <option value="">Select class</option>

                    {classes.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({item.code})
                      </option>
                    ))}
                  </select>

                  {classes.length === 0 && (
                    <p className="mt-1 text-xs text-red-600">
                      No classes available.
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
                disabled={submitting || classes.length === 0}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save size={17} />
                {submitting ? "Updating..." : "Update Student"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
