import { useEffect, useState } from "react";
import { X } from "lucide-react";

interface Student {
  id: number;
  student_code: string;
  first_name: string;
  last_name: string;
}

interface CourseOffering {
  id: number;
  offering_code: string;
  section_name: string;
  status: string;
  course?: {
    course_code: string;
    name: string;
  };
}

interface Enrollment {
  id: number;
  student_id: number;
  course_offering_id: number;
  enrollment_date: string;
  status: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

interface EditEnrollmentFormProps {
  enrollmentId: number;
  onClose: () => void;
  onUpdated: () => void;
}

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

export default function EditEnrollmentForm({
  enrollmentId,
  onClose,
  onUpdated,
}: EditEnrollmentFormProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [offerings, setOfferings] = useState<CourseOffering[]>([]);

  const [studentId, setStudentId] = useState("");
  const [offeringId, setOfferingId] = useState("");
  const [enrollmentDate, setEnrollmentDate] = useState("");
  const [status, setStatus] = useState("enrolled");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [studentResponse, offeringResponse, enrollmentResponse] =
          await Promise.all([
            fetch(`${API_URL}/students`, {
              headers: { Accept: "application/json" },
            }),
            fetch(`${API_URL}/course-offerings`, {
              headers: { Accept: "application/json" },
            }),
            fetch(`${API_URL}/enrollments/${enrollmentId}`, {
              headers: { Accept: "application/json" },
            }),
          ]);

        if (
          !studentResponse.ok ||
          !offeringResponse.ok ||
          !enrollmentResponse.ok
        ) {
          throw new Error("Failed to load enrollment information.");
        }

        const studentResult: ApiResponse<Student[]> =
          await studentResponse.json();

        const offeringResult: ApiResponse<CourseOffering[]> =
          await offeringResponse.json();

        const enrollmentResult: ApiResponse<Enrollment> =
          await enrollmentResponse.json();

        if (
          !studentResult.success ||
          !offeringResult.success ||
          !enrollmentResult.success
        ) {
          throw new Error("Unable to retrieve enrollment information.");
        }

        const enrollment = enrollmentResult.data;

        setStudents(studentResult.data);
        setOfferings(
          offeringResult.data.filter(
            (offering) =>
              offering.status !== "cancelled" &&
              offering.status !== "completed",
          ),
        );

        setStudentId(String(enrollment.student_id));
        setOfferingId(String(enrollment.course_offering_id));
        setEnrollmentDate(enrollment.enrollment_date?.slice(0, 10) ?? "");
        setStatus(enrollment.status);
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

    fetchData();
  }, [enrollmentId]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!studentId || !offeringId || !enrollmentDate) {
      setError("Please complete all required fields.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const response = await fetch(`${API_URL}/enrollments/${enrollmentId}`, {
        method: "PUT",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          student_id: Number(studentId),
          course_offering_id: Number(offeringId),
          enrollment_date: enrollmentDate,
          status,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        if (result.errors) {
          const validationMessage = Object.values(result.errors)
            .flat()
            .join(" ");

          throw new Error(validationMessage);
        }

        throw new Error(result.message || "Failed to update enrollment.");
      }

      onUpdated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Edit Enrollment
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Update student enrollment information.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-8 text-center text-sm text-slate-500">
              Loading enrollment information...
            </div>
          ) : (
            <>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Student <span className="text-red-500">*</span>
                </label>

                <select
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className={inputClass}
                  required
                >
                  <option value="">Select Student</option>

                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.student_code} - {student.first_name}{" "}
                      {student.last_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Course Offering <span className="text-red-500">*</span>
                </label>

                <select
                  value={offeringId}
                  onChange={(e) => setOfferingId(e.target.value)}
                  className={inputClass}
                  required
                >
                  <option value="">Select Course Offering</option>

                  {offerings.map((offering) => (
                    <option key={offering.id} value={offering.id}>
                      {offering.offering_code} -{" "}
                      {offering.course?.course_code ?? "Course"}{" "}
                      {offering.course?.name ?? ""} - Section{" "}
                      {offering.section_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Enrollment Date <span className="text-red-500">*</span>
                </label>

                <input
                  type="date"
                  value={enrollmentDate}
                  onChange={(e) => setEnrollmentDate(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Status
                </label>

                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className={inputClass}
                >
                  <option value="enrolled">Enrolled</option>
                  <option value="dropped">Dropped</option>
                  <option value="completed">Completed</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
            </>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || saving}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : "Update Enrollment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
