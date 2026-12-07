import { useEffect, useState } from "react";
import { X, Save } from "lucide-react";

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

interface Course {
  id: number;
  course_code: string;
  name: string;
}

interface UniversityClass {
  id: number;
  code: string;
  name: string;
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

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

interface Props {
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddCourseOfferingForm({ onClose, onSuccess }: Props) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [classes, setClasses] = useState<UniversityClass[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);

  const [loadingOptions, setLoadingOptions] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    course_id: "",
    class_id: "",
    teacher_id: "",
    semester_id: "",
    offering_code: "",
    section_name: "A",
    capacity: "40",
    room: "",
    status: "scheduled",
  });

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        setLoadingOptions(true);
        setError("");

        const [courseRes, classRes, teacherRes, semesterRes] =
          await Promise.all([
            fetch(`${API_URL}/courses`, {
              headers: { Accept: "application/json" },
            }),
            fetch(`${API_URL}/classes`, {
              headers: { Accept: "application/json" },
            }),
            fetch(`${API_URL}/teachers`, {
              headers: { Accept: "application/json" },
            }),
            fetch(`${API_URL}/semesters`, {
              headers: { Accept: "application/json" },
            }),
          ]);

        if (
          !courseRes.ok ||
          !classRes.ok ||
          !teacherRes.ok ||
          !semesterRes.ok
        ) {
          throw new Error("Failed to load dropdown data.");
        }

        const [courseData, classData, teacherData, semesterData] =
          await Promise.all([
            courseRes.json() as Promise<ApiResponse<Course[]>>,
            classRes.json() as Promise<ApiResponse<UniversityClass[]>>,
            teacherRes.json() as Promise<ApiResponse<Teacher[]>>,
            semesterRes.json() as Promise<ApiResponse<Semester[]>>,
          ]);

        if (
          !courseData.success ||
          !classData.success ||
          !teacherData.success ||
          !semesterData.success
        ) {
          throw new Error("Unable to retrieve dropdown data.");
        }

        setCourses(courseData.data);
        setClasses(classData.data);
        setTeachers(teacherData.data);
        setSemesters(semesterData.data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to connect to the server.",
        );
      } finally {
        setLoadingOptions(false);
      }
    };

    fetchOptions();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const response = await fetch(`${API_URL}/course-offerings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          course_id: Number(form.course_id),
          class_id: Number(form.class_id),
          teacher_id: Number(form.teacher_id),
          semester_id: Number(form.semester_id),
          offering_code: form.offering_code.trim(),
          section_name: form.section_name.trim(),
          capacity: Number(form.capacity),
          room: form.room.trim() || null,
          status: form.status,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        const validationMessages = result.errors
          ? Object.values(result.errors).flat().join(" ")
          : "";

        throw new Error(
          validationMessages ||
            result.message ||
            "Failed to create course offering.",
        );
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create course offering.",
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Add Course Offering
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Assign a course to a class, teacher and semester.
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

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {loadingOptions ? (
            <div className="py-8 text-center text-sm text-slate-500">
              Loading courses, classes, teachers and semesters...
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Course *</label>
                  <select
                    name="course_id"
                    value={form.course_id}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  >
                    <option value="">Select Course</option>
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.course_code} - {course.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Class *</label>
                  <select
                    name="class_id"
                    value={form.class_id}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  >
                    <option value="">Select Class</option>
                    {classes.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.code} - {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Teacher *</label>
                  <select
                    name="teacher_id"
                    value={form.teacher_id}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  >
                    <option value="">Select Teacher</option>
                    {teachers.map((teacher) => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.teacher_code} - {teacher.first_name}{" "}
                        {teacher.last_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Semester *</label>
                  <select
                    name="semester_id"
                    value={form.semester_id}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  >
                    <option value="">Select Semester</option>
                    {semesters.map((semester) => (
                      <option key={semester.id} value={semester.id}>
                        {semester.name}
                        {semester.semester_number
                          ? ` - Semester ${semester.semester_number}`
                          : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Offering Code *</label>
                  <input
                    type="text"
                    name="offering_code"
                    value={form.offering_code}
                    onChange={handleChange}
                    required
                    maxLength={30}
                    placeholder="e.g. WEB-Y2-S1-A"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Section *</label>
                  <input
                    type="text"
                    name="section_name"
                    value={form.section_name}
                    onChange={handleChange}
                    required
                    maxLength={50}
                    placeholder="e.g. A"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Capacity *</label>
                  <input
                    type="number"
                    name="capacity"
                    value={form.capacity}
                    onChange={handleChange}
                    required
                    min={1}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Room</label>
                  <input
                    type="text"
                    name="room"
                    value={form.room}
                    onChange={handleChange}
                    maxLength={50}
                    placeholder="e.g. B202"
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>Status *</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  >
                    <option value="scheduled">Scheduled</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || loadingOptions}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Offering"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
