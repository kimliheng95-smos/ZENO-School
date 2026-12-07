import { useEffect, useState } from "react";
import { X, BookOpen } from "lucide-react";

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

interface Props {
  courseId: number;
  onClose: () => void;
}

interface Course {
  id: number;
  course_code: string;
  name: string;
  name_kh: string | null;
  description: string | null;
  major_id: number;
  major?: {
    id: number;
    name: string;
    code: string;
  };
  credit_hours: number;
  lecture_hours: number;
  lab_hours: number;
  course_type: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: Course;
}

const InfoItem = ({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) => (
  <div className="rounded-xl border border-slate-200 p-4">
    <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500">
      {label}
    </p>
    <p className="break-words text-sm font-semibold text-slate-800">{value}</p>
  </div>
);

export default function ViewCourseDetails({ courseId, onClose }: Props) {
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/courses/${courseId}`, {
          headers: {
            Accept: "application/json",
          },
        });

        const result: ApiResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to retrieve course.");
        }

        setCourse(result.data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to connect to the server.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [courseId]);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString();
  };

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
              <h2 className="text-lg font-bold text-slate-800">
                Course Details
              </h2>
              <p className="text-sm text-slate-500">
                View complete course information.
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

        {/* Content */}
        <div className="p-6">
          {loading ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Loading course details...
            </div>
          ) : error ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          ) : course ? (
            <div className="space-y-6">
              {/* Course Header */}
              <div className="rounded-xl bg-slate-50 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Course Code
                    </p>

                    <h3 className="mt-1 text-xl font-bold text-slate-800">
                      {course.course_code}
                    </h3>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      course.is_active
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {course.is_active ? "Active" : "Inactive"}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-semibold text-slate-800">
                  {course.name}
                </h3>

                {course.name_kh && (
                  <p className="mt-1 text-sm text-slate-500">
                    {course.name_kh}
                  </p>
                )}
              </div>

              {/* Academic Information */}
              <div>
                <h3 className="mb-3 text-sm font-bold text-slate-800">
                  Academic Information
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <InfoItem
                    label="Major"
                    value={
                      course.major
                        ? `${course.major.name} (${course.major.code})`
                        : "N/A"
                    }
                  />

                  <InfoItem
                    label="Course Type"
                    value={
                      course.course_type.charAt(0).toUpperCase() +
                      course.course_type.slice(1)
                    }
                  />

                  <InfoItem label="Credit Hours" value={course.credit_hours} />

                  <InfoItem
                    label="Lecture Hours"
                    value={course.lecture_hours}
                  />

                  <InfoItem label="Lab Hours" value={course.lab_hours} />

                  <InfoItem
                    label="Total Class Hours"
                    value={course.lecture_hours + course.lab_hours}
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="mb-3 text-sm font-bold text-slate-800">
                  Description
                </h3>

                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="whitespace-pre-wrap text-sm text-slate-600">
                    {course.description || "No description available."}
                  </p>
                </div>
              </div>

              {/* Record Information */}
              <div>
                <h3 className="mb-3 text-sm font-bold text-slate-800">
                  Record Information
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <InfoItem label="Course ID" value={course.id} />

                  <InfoItem
                    label="Created At"
                    value={formatDate(course.created_at)}
                  />

                  <InfoItem
                    label="Last Updated"
                    value={formatDate(course.updated_at)}
                  />
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-800 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
