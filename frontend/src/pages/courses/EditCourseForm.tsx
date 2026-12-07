import { useEffect, useState } from "react";
import { X, BookOpen } from "lucide-react";

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

interface Props {
  courseId: number;
  onClose: () => void;
  onUpdated: () => void;
}

interface Course {
  id: number;
  course_code: string;
  name: string;
  name_kh: string | null;
  description: string | null;
  major_id: number;
  credit_hours: number;
  lecture_hours: number;
  lab_hours: number;
  course_type: string;
  is_active: boolean;
}

interface Major {
  id: number;
  name: string;
  code: string;
  is_active: boolean;
}

interface ApiResponse {
  success: boolean;
  message: string;
  data?: Course;
  errors?: Record<string, string[]>;
}

interface MajorApiResponse {
  success: boolean;
  message: string;
  data: Major[];
}

export default function EditCourseForm({
  courseId,
  onClose,
  onUpdated,
}: Props) {
  const [majors, setMajors] = useState<Major[]>([]);

  const [courseCode, setCourseCode] = useState("");
  const [name, setName] = useState("");
  const [nameKh, setNameKh] = useState("");
  const [description, setDescription] = useState("");
  const [majorId, setMajorId] = useState("");
  const [creditHours, setCreditHours] = useState("3");
  const [lectureHours, setLectureHours] = useState("0");
  const [labHours, setLabHours] = useState("0");
  const [courseType, setCourseType] = useState("core");
  const [isActive, setIsActive] = useState(true);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string[]>
  >({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [courseResponse, majorResponse] = await Promise.all([
          fetch(`${API_URL}/courses/${courseId}`, {
            headers: { Accept: "application/json" },
          }),
          fetch(`${API_URL}/majors`, {
            headers: { Accept: "application/json" },
          }),
        ]);

        if (!courseResponse.ok || !majorResponse.ok) {
          throw new Error("Failed to retrieve course information.");
        }

        const courseResult: ApiResponse = await courseResponse.json();
        const majorResult: MajorApiResponse = await majorResponse.json();

        if (
          !courseResult.success ||
          !courseResult.data ||
          !majorResult.success
        ) {
          throw new Error(
            courseResult.message ||
              majorResult.message ||
              "Failed to load data.",
          );
        }

        const course = courseResult.data;

        setMajors(
          majorResult.data.filter(
            (major) => major.is_active || major.id === course.major_id,
          ),
        );

        setCourseCode(course.course_code);
        setName(course.name);
        setNameKh(course.name_kh ?? "");
        setDescription(course.description ?? "");
        setMajorId(String(course.major_id));
        setCreditHours(String(course.credit_hours));
        setLectureHours(String(course.lecture_hours));
        setLabHours(String(course.lab_hours));
        setCourseType(course.course_type);
        setIsActive(course.is_active);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load course information.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [courseId]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setSubmitting(true);
    setError("");
    setValidationErrors({});

    try {
      const response = await fetch(`${API_URL}/courses/${courseId}`, {
        method: "PUT",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          course_code: courseCode.trim(),
          name: name.trim(),
          name_kh: nameKh.trim() || null,
          description: description.trim() || null,
          major_id: Number(majorId),
          credit_hours: Number(creditHours),
          lecture_hours: Number(lectureHours),
          lab_hours: Number(labHours),
          course_type: courseType,
          is_active: isActive,
        }),
      });

      const result: ApiResponse = await response.json();

      if (!response.ok || !result.success) {
        if (response.status === 422 && result.errors) {
          setValidationErrors(result.errors);
          setError(result.message || "Please check your information.");
        } else {
          setError(result.message || "Failed to update course.");
        }

        return;
      }

      onUpdated();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to connect to the server.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getFieldError = (field: string) => validationErrors[field]?.[0];

  const inputClass =
    "w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <BookOpen size={22} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-800">Edit Course</h2>

              <p className="text-sm text-slate-500">
                Update course information.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        {loading ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500">
            Loading course...
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="space-y-5 px-6 py-6">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              {/* Course Code and Name */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Course Code *
                  </label>

                  <input
                    type="text"
                    value={courseCode}
                    onChange={(e) => setCourseCode(e.target.value)}
                    maxLength={30}
                    required
                    className={inputClass}
                  />

                  {getFieldError("course_code") && (
                    <p className="mt-1 text-xs text-red-500">
                      {getFieldError("course_code")}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Course Name *
                  </label>

                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={150}
                    required
                    className={inputClass}
                  />

                  {getFieldError("name") && (
                    <p className="mt-1 text-xs text-red-500">
                      {getFieldError("name")}
                    </p>
                  )}
                </div>
              </div>

              {/* Khmer Name */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Course Name (Khmer)
                </label>

                <input
                  type="text"
                  value={nameKh}
                  onChange={(e) => setNameKh(e.target.value)}
                  maxLength={150}
                  className={inputClass}
                />

                {getFieldError("name_kh") && (
                  <p className="mt-1 text-xs text-red-500">
                    {getFieldError("name_kh")}
                  </p>
                )}
              </div>

              {/* Major */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Major *
                </label>

                <select
                  value={majorId}
                  onChange={(e) => setMajorId(e.target.value)}
                  required
                  className={inputClass}
                >
                  <option value="">Select Major</option>

                  {majors.map((major) => (
                    <option key={major.id} value={major.id}>
                      {major.name} ({major.code})
                    </option>
                  ))}
                </select>

                {getFieldError("major_id") && (
                  <p className="mt-1 text-xs text-red-500">
                    {getFieldError("major_id")}
                  </p>
                )}
              </div>

              {/* Hours */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Credit Hours *
                  </label>

                  <input
                    type="number"
                    value={creditHours}
                    onChange={(e) => setCreditHours(e.target.value)}
                    min={0}
                    max={255}
                    required
                    className={inputClass}
                  />

                  {getFieldError("credit_hours") && (
                    <p className="mt-1 text-xs text-red-500">
                      {getFieldError("credit_hours")}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Lecture Hours *
                  </label>

                  <input
                    type="number"
                    value={lectureHours}
                    onChange={(e) => setLectureHours(e.target.value)}
                    min={0}
                    max={255}
                    required
                    className={inputClass}
                  />

                  {getFieldError("lecture_hours") && (
                    <p className="mt-1 text-xs text-red-500">
                      {getFieldError("lecture_hours")}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Lab Hours *
                  </label>

                  <input
                    type="number"
                    value={labHours}
                    onChange={(e) => setLabHours(e.target.value)}
                    min={0}
                    max={255}
                    required
                    className={inputClass}
                  />

                  {getFieldError("lab_hours") && (
                    <p className="mt-1 text-xs text-red-500">
                      {getFieldError("lab_hours")}
                    </p>
                  )}
                </div>
              </div>

              {/* Course Type */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Course Type *
                </label>

                <select
                  value={courseType}
                  onChange={(e) => setCourseType(e.target.value)}
                  required
                  className={inputClass}
                >
                  <option value="core">Core</option>
                  <option value="elective">Elective</option>
                  <option value="general">General</option>
                </select>

                {getFieldError("course_type") && (
                  <p className="mt-1 text-xs text-red-500">
                    {getFieldError("course_type")}
                  </p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className={inputClass}
                  placeholder="Enter course description..."
                />

                {getFieldError("description") && (
                  <p className="mt-1 text-xs text-red-500">
                    {getFieldError("description")}
                  </p>
                )}
              </div>

              {/* Status */}
              <div className="rounded-xl border border-slate-200 p-4">
                <label className="flex cursor-pointer items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-700">
                      Active Status
                    </p>

                    <p className="text-xs text-slate-500">
                      Allow this course to be used.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 accent-blue-600"
                  />
                </label>
              </div>
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 flex justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <BookOpen size={17} />
                {submitting ? "Updating..." : "Update Course"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
