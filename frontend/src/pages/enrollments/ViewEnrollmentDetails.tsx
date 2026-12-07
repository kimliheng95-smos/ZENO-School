import { useEffect, useState } from "react";
import { X } from "lucide-react";

interface EnrollmentDetails {
  id: number;
  student_id: number;
  course_offering_id: number;
  enrollment_date: string;
  status: string;
  midterm_score: number | null;
  final_score: number | null;
  total_score: number | null;
  letter_grade: string | null;
  grade_point: number | null;
  remarks: string | null;

  student?: {
    student_code: string;
    first_name: string;
    last_name: string;
    email: string | null;
    studentClass?: {
      name: string;
      year_level: number;
    };
    student_class?: {
      name: string;
      year_level: number;
    };
  };

  courseOffering?: {
    offering_code: string;
    section_name: string;
    capacity: number;
    room: string | null;
    status: string;

    course?: {
      course_code: string;
      name: string;
      credit_hours: number;
    };

    studentClass?: {
      name: string;
      year_level: number;
    };

    student_class?: {
      name: string;
      year_level: number;
    };

    teacher?: {
      teacher_code: string;
      first_name: string;
      last_name: string;
    };

    semester?: {
      name: string;
    };
  };

  course_offering?: EnrollmentDetails["courseOffering"];
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

interface ViewEnrollmentDetailsProps {
  enrollmentId: number;
  onClose: () => void;
}

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

const DetailItem = ({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) => (
  <div>
    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
      {label}
    </p>
    <p className="mt-1 text-sm font-medium text-slate-800">
      {value === null || value === undefined || value === "" ? "—" : value}
    </p>
  </div>
);

export default function ViewEnrollmentDetails({
  enrollmentId,
  onClose,
}: ViewEnrollmentDetailsProps) {
  const [enrollment, setEnrollment] = useState<EnrollmentDetails | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEnrollment = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/enrollments/${enrollmentId}`, {
          headers: {
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP Error: ${response.status}`);
        }

        const result: ApiResponse<EnrollmentDetails> = await response.json();

        if (!result.success) {
          throw new Error(result.message || "Failed to retrieve enrollment.");
        }

        setEnrollment(result.data);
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

    fetchEnrollment();
  }, [enrollmentId]);

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "enrolled":
        return "bg-emerald-100 text-emerald-700";
      case "completed":
        return "bg-blue-100 text-blue-700";
      case "dropped":
        return "bg-amber-100 text-amber-700";
      case "failed":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const courseOffering =
    enrollment?.courseOffering ?? enrollment?.course_offering;

  const studentClass =
    courseOffering?.studentClass ??
    courseOffering?.student_class ??
    enrollment?.student?.studentClass ??
    enrollment?.student?.student_class;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Enrollment Details
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              View complete enrollment information.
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

        <div className="space-y-6 p-6">
          {loading && (
            <div className="py-12 text-center text-sm text-slate-500">
              Loading enrollment details...
            </div>
          )}

          {!loading && error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          {!loading && !error && enrollment && (
            <>
              {/* Enrollment Information */}
              <section>
                <h3 className="mb-4 font-semibold text-slate-800">
                  Enrollment Information
                </h3>

                <div className="grid grid-cols-2 gap-5 rounded-xl bg-slate-50 p-5">
                  <DetailItem label="Enrollment ID" value={enrollment.id} />

                  <DetailItem
                    label="Enrollment Date"
                    value={enrollment.enrollment_date?.slice(0, 10)}
                  />

                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Status
                    </p>
                    <span
                      className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusStyle(enrollment.status)}`}
                    >
                      {enrollment.status}
                    </span>
                  </div>
                </div>
              </section>

              {/* Student Information */}
              <section>
                <h3 className="mb-4 font-semibold text-slate-800">
                  Student Information
                </h3>

                <div className="grid grid-cols-2 gap-5 rounded-xl border border-slate-200 p-5">
                  <DetailItem
                    label="Student ID"
                    value={enrollment.student?.student_code}
                  />

                  <DetailItem
                    label="Student Name"
                    value={
                      enrollment.student
                        ? `${enrollment.student.first_name} ${enrollment.student.last_name}`
                        : undefined
                    }
                  />

                  <DetailItem label="Email" value={enrollment.student?.email} />

                  <DetailItem label="Class" value={studentClass?.name} />

                  <DetailItem
                    label="Year Level"
                    value={
                      studentClass?.year_level
                        ? `Year ${studentClass.year_level}`
                        : undefined
                    }
                  />
                </div>
              </section>

              {/* Course Offering Information */}
              <section>
                <h3 className="mb-4 font-semibold text-slate-800">
                  Course Offering Information
                </h3>

                <div className="grid grid-cols-2 gap-5 rounded-xl border border-slate-200 p-5">
                  <DetailItem
                    label="Offering Code"
                    value={courseOffering?.offering_code}
                  />

                  <DetailItem
                    label="Course Code"
                    value={courseOffering?.course?.course_code}
                  />

                  <DetailItem
                    label="Course Name"
                    value={courseOffering?.course?.name}
                  />

                  <DetailItem
                    label="Section"
                    value={courseOffering?.section_name}
                  />

                  <DetailItem
                    label="Class"
                    value={
                      courseOffering?.studentClass?.name ??
                      courseOffering?.student_class?.name
                    }
                  />

                  <DetailItem
                    label="Teacher"
                    value={
                      courseOffering?.teacher
                        ? `${courseOffering.teacher.first_name} ${courseOffering.teacher.last_name}`
                        : undefined
                    }
                  />

                  <DetailItem
                    label="Semester"
                    value={courseOffering?.semester?.name}
                  />

                  <DetailItem label="Room" value={courseOffering?.room} />

                  <DetailItem
                    label="Capacity"
                    value={courseOffering?.capacity}
                  />
                </div>
              </section>

              {/* Academic Results */}
              <section>
                <h3 className="mb-4 font-semibold text-slate-800">
                  Academic Results
                </h3>

                <div className="grid grid-cols-2 gap-5 rounded-xl border border-slate-200 p-5">
                  <DetailItem
                    label="Midterm Score"
                    value={enrollment.midterm_score}
                  />

                  <DetailItem
                    label="Final Score"
                    value={enrollment.final_score}
                  />

                  <DetailItem
                    label="Total Score"
                    value={enrollment.total_score}
                  />

                  <DetailItem
                    label="Letter Grade"
                    value={enrollment.letter_grade}
                  />

                  <DetailItem
                    label="Grade Point"
                    value={enrollment.grade_point}
                  />

                  <DetailItem label="Remarks" value={enrollment.remarks} />
                </div>
              </section>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-100 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
