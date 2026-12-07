import { useEffect, useState } from "react";
import { X, Save } from "lucide-react";

interface Major {
  id: number;
  name: string;
  code: string;
  is_active: boolean;
}

interface AcademicYear {
  id: number;
  name: string;
  is_active: boolean;
}

interface Semester {
  id: number;
  academic_year_id: number;
  name: string;
  semester_number: number;
  is_active: boolean;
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
}

interface ListApiResponse<T> {
  success: boolean;
  message: string;
  data: T[];
}

interface ClassApiResponse {
  success: boolean;
  message: string;
  data: UniversityClass;
}

interface EditClassFormProps {
  classId: number;
  onClose: () => void;
  onUpdated: () => void;
}

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

export default function EditClassForm({
  classId,
  onClose,
  onUpdated,
}: EditClassFormProps) {
  const [majors, setMajors] = useState<Major[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    major_id: "",
    academic_year_id: "",
    semester_id: "",
    name: "",
    code: "",
    year_level: "1",
    capacity: "40",
    room: "",
    schedule: "",
    is_active: "true",
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [
          classResponse,
          majorResponse,
          academicYearResponse,
          semesterResponse,
        ] = await Promise.all([
          fetch(`${API_URL}/classes/${classId}`, {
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
          throw new Error("Unable to load class information.");
        }

        if (!majorResponse.ok) {
          throw new Error("Unable to load majors.");
        }

        if (!academicYearResponse.ok) {
          throw new Error("Unable to load academic years.");
        }

        if (!semesterResponse.ok) {
          throw new Error("Unable to load semesters.");
        }

        const classResult: ClassApiResponse = await classResponse.json();
        const majorResult: ListApiResponse<Major> = await majorResponse.json();
        const academicYearResult: ListApiResponse<AcademicYear> =
          await academicYearResponse.json();
        const semesterResult: ListApiResponse<Semester> =
          await semesterResponse.json();

        if (!classResult.success) {
          throw new Error(classResult.message);
        }

        if (!majorResult.success) {
          throw new Error(majorResult.message);
        }

        if (!academicYearResult.success) {
          throw new Error(academicYearResult.message);
        }

        if (!semesterResult.success) {
          throw new Error(semesterResult.message);
        }

        const classData = classResult.data;

        setMajors(majorResult.data);
        setAcademicYears(academicYearResult.data);
        setSemesters(semesterResult.data);

        setForm({
          major_id: String(classData.major_id),
          academic_year_id: String(classData.academic_year_id),
          semester_id: String(classData.semester_id),
          name: classData.name ?? "",
          code: classData.code ?? "",
          year_level: String(classData.year_level ?? 1),
          capacity: String(classData.capacity ?? 40),
          room: classData.room ?? "",
          schedule: classData.schedule ?? "",
          is_active: classData.is_active ? "true" : "false",
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load class information.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [classId]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "academic_year_id" ? { semester_id: "" } : {}),
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    try {
      setSubmitting(true);

      const payload = {
        ...form,
        major_id: Number(form.major_id),
        academic_year_id: Number(form.academic_year_id),
        semester_id: Number(form.semester_id),
        year_level: Number(form.year_level),
        capacity: Number(form.capacity),
        room: form.room || null,
        schedule: form.schedule || null,
        is_active: form.is_active === "true",
      };

      const response = await fetch(`${API_URL}/classes/${classId}`, {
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

        throw new Error(result.message || "Failed to update class.");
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

  const filteredSemesters = semesters.filter(
    (semester) => String(semester.academic_year_id) === form.academic_year_id,
  );

  const noDropdownData =
    majors.length === 0 ||
    academicYears.length === 0 ||
    filteredSemesters.length === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Edit Class</h2>

            <p className="text-sm text-slate-500">Update class information.</p>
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
            Loading class information...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 p-5">
            {/* Class Information */}
            <div>
              <h3 className="mb-3 font-semibold text-slate-800">
                Class Information
              </h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Major */}
                <div className="md:col-span-2">
                  <label className={labelClass}>Major *</label>

                  <select
                    name="major_id"
                    value={form.major_id}
                    onChange={handleChange}
                    className={inputClass}
                    required
                    disabled={majors.length === 0}
                  >
                    <option value="">Select major</option>

                    {majors.map((major) => (
                      <option key={major.id} value={major.id}>
                        {major.name} ({major.code})
                        {!major.is_active ? " - Inactive" : ""}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Academic Year */}
                <div>
                  <label className={labelClass}>Academic Year *</label>

                  <select
                    name="academic_year_id"
                    value={form.academic_year_id}
                    onChange={handleChange}
                    className={inputClass}
                    required
                    disabled={academicYears.length === 0}
                  >
                    <option value="">Select academic year</option>

                    {academicYears.map((year) => (
                      <option key={year.id} value={year.id}>
                        {year.name}
                        {!year.is_active ? " - Inactive" : ""}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Semester */}
                <div>
                  <label className={labelClass}>Semester *</label>

                  <select
                    name="semester_id"
                    value={form.semester_id}
                    onChange={handleChange}
                    className={inputClass}
                    required
                    disabled={filteredSemesters.length === 0}
                  >
                    <option value="">Select semester</option>

                    {filteredSemesters.map((semester) => (
                      <option key={semester.id} value={semester.id}>
                        {semester.name}
                        {!semester.is_active ? " - Inactive" : ""}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Class Name */}
                <div>
                  <label className={labelClass}>Class Name *</label>

                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    className={inputClass}
                    maxLength={100}
                    required
                  />
                </div>

                {/* Class Code */}
                <div>
                  <label className={labelClass}>Class Code *</label>

                  <input
                    name="code"
                    value={form.code}
                    onChange={handleChange}
                    className={inputClass}
                    maxLength={30}
                    required
                  />
                </div>

                {/* Year Level */}
                <div>
                  <label className={labelClass}>Year Level *</label>

                  <input
                    type="number"
                    name="year_level"
                    value={form.year_level}
                    onChange={handleChange}
                    className={inputClass}
                    min={1}
                    max={10}
                    required
                  />
                </div>

                {/* Capacity */}
                <div>
                  <label className={labelClass}>Capacity *</label>

                  <input
                    type="number"
                    name="capacity"
                    value={form.capacity}
                    onChange={handleChange}
                    className={inputClass}
                    min={1}
                    required
                  />
                </div>

                {/* Room */}
                <div>
                  <label className={labelClass}>Room</label>

                  <input
                    name="room"
                    value={form.room}
                    onChange={handleChange}
                    className={inputClass}
                    maxLength={50}
                  />
                </div>

                {/* Schedule */}
                <div>
                  <label className={labelClass}>Schedule</label>

                  <input
                    name="schedule"
                    value={form.schedule}
                    onChange={handleChange}
                    className={inputClass}
                    maxLength={255}
                  />
                </div>
              </div>
            </div>

            {/* Status */}
            <div className="border-t border-slate-200 pt-5">
              <h3 className="mb-3 font-semibold text-slate-800">
                Class Status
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

            {noDropdownData && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
                Some required data is unavailable. Please check majors, academic
                years and semesters.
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
                disabled={submitting || noDropdownData}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save size={17} />
                {submitting ? "Updating..." : "Update Class"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
