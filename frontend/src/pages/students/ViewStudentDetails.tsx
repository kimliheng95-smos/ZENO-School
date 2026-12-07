
import { useEffect, useState } from "react";
import { X, UserRound } from "lucide-react";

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

interface ViewStudentDetailsProps {
  studentId: number;
  onClose: () => void;
}

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

const DetailItem = ({
  label,
  value,
}: {
  label: string;
  value: string | number | null;
}) => (
  <div>
    <p className="mb-1 text-xs font-medium text-slate-500">{label}</p>
    <p className="break-words text-sm font-medium text-slate-800">
      {value === null || value === "" ? "—" : value}
    </p>
  </div>
);

export default function ViewStudentDetails({
  studentId,
  onClose,
}: ViewStudentDetailsProps) {
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/students/${studentId}`,
          {
            headers: {
              Accept: "application/json",
            },
          }
        );

        const result: StudentApiResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load student details."
          );
        }

        setStudent(result.data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load student details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStudent();
  }, [studentId]);

  const formatDate = (date: string | null) => {
    if (!date) return "—";

    return date.slice(0, 10);
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "active":
        return "bg-emerald-100 text-emerald-700";
      case "inactive":
        return "bg-slate-100 text-slate-600";
      case "graduated":
        return "bg-blue-100 text-blue-700";
      case "suspended":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">

        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Student Details
            </h2>
            <p className="text-sm text-slate-500">
              Student information from database.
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

        {loading && (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading student details...
          </div>
        )}

        {!loading && error && (
          <div className="p-10 text-center text-sm text-red-600">
            {error}
          </div>
        )}

        {!loading && !error && student && (
          <div className="space-y-6 p-5">

            <div className="flex items-center gap-4 rounded-xl bg-slate-50 p-4">
              <div className="rounded-full bg-blue-100 p-4 text-blue-600">
                <UserRound size={28} />
              </div>

              <div className="min-w-0">
                <h3 className="font-bold text-slate-800">
                  {student.first_name} {student.last_name}
                </h3>

                <p className="text-sm text-slate-500">
                  {student.first_name_kh || student.last_name_kh
                    ? `${student.first_name_kh ?? ""} ${student.last_name_kh ?? ""}`
                    : "—"}
                </p>

                <p className="mt-1 text-xs text-blue-600">
                  {student.student_code}
                </p>
              </div>

              <span
                className={`ml-auto rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusStyle(student.status)}`}
              >
                {student.status}
              </span>
            </div>

            <section>
              <h3 className="mb-4 border-b border-slate-200 pb-2 font-semibold text-slate-800">
                Personal Information
              </h3>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <DetailItem label="First Name" value={student.first_name} />
                <DetailItem label="Last Name" value={student.last_name} />
                <DetailItem label="First Name (Khmer)" value={student.first_name_kh} />
                <DetailItem label="Last Name (Khmer)" value={student.last_name_kh} />
                <DetailItem label="Gender" value={student.gender} />
                <DetailItem label="Date of Birth" value={formatDate(student.date_of_birth)} />
                <DetailItem label="Email" value={student.email} />
                <DetailItem label="Phone" value={student.phone} />
                <DetailItem label="Address" value={student.address} />
              </div>
            </section>

            <section>
              <h3 className="mb-4 border-b border-slate-200 pb-2 font-semibold text-slate-800">
                Academic Information
              </h3>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <DetailItem label="Student Code" value={student.student_code} />
                <DetailItem label="Class ID" value={student.class_id} />
                <DetailItem label="Enrollment Date" value={formatDate(student.enrollment_date)} />
                <DetailItem label="Status" value={student.status} />
              </div>
            </section>

            <div className="flex justify-end border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-slate-800 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}