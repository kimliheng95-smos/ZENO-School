import { useEffect, useState } from "react";
import { X, UserRound, LoaderCircle } from "lucide-react";

interface Department {
  id: number;
  name: string;
  code: string;
}

interface Teacher {
  id: number;
  teacher_code: string;
  first_name: string;
  last_name: string;
  first_name_kh: string | null;
  last_name_kh: string | null;
  gender: string;
  date_of_birth: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  department_id: number;
  department: Department | null;
  hire_date: string;
  employment_status: string;
}

interface TeacherApiResponse {
  success: boolean;
  message: string;
  data: Teacher;
}

interface ViewTeacherDetailsProps {
  teacherId: number;
  onClose: () => void;
}

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

const DetailItem = ({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) => (
  <div>
    <p className="text-xs font-medium text-slate-500">{label}</p>
    <p className="mt-1 text-sm font-medium text-slate-800">{value || "-"}</p>
  </div>
);

export default function ViewTeacherDetails({
  teacherId,
  onClose,
}: ViewTeacherDetailsProps) {
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTeacher = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/teachers/${teacherId}`, {
          headers: {
            Accept: "application/json",
          },
        });

        const result: TeacherApiResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to retrieve teacher information.",
          );
        }

        setTeacher(result.data);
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

    fetchTeacher();
  }, [teacherId]);

  const formatDate = (date: string | null) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-GB");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <UserRound size={22} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Teacher Details
              </h2>
              <p className="text-sm text-slate-500">
                View complete teacher information.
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

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-slate-500">
            <LoaderCircle size={18} className="animate-spin" />
            Loading teacher information...
          </div>
        ) : error ? (
          <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        ) : teacher ? (
          <div className="space-y-6 p-6">
            <div>
              <h3 className="mb-4 text-sm font-semibold text-slate-800">
                Personal Information
              </h3>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <DetailItem label="Teacher Code" value={teacher.teacher_code} />
                <DetailItem
                  label="Full Name"
                  value={`${teacher.first_name} ${teacher.last_name}`}
                />
                <DetailItem
                  label="Khmer Name"
                  value={`${teacher.first_name_kh || ""} ${teacher.last_name_kh || ""}`.trim()}
                />
                <DetailItem label="Gender" value={teacher.gender} />
                <DetailItem
                  label="Date of Birth"
                  value={formatDate(teacher.date_of_birth)}
                />
              </div>
            </div>

            <div className="border-t border-slate-100 pt-5">
              <h3 className="mb-4 text-sm font-semibold text-slate-800">
                Contact Information
              </h3>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <DetailItem label="Email" value={teacher.email} />
                <DetailItem label="Phone" value={teacher.phone} />
                <div className="sm:col-span-2">
                  <DetailItem label="Address" value={teacher.address} />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-5">
              <h3 className="mb-4 text-sm font-semibold text-slate-800">
                Employment Information
              </h3>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <DetailItem
                  label="Department"
                  value={teacher.department?.name}
                />
                <DetailItem
                  label="Department Code"
                  value={teacher.department?.code}
                />
                <DetailItem
                  label="Hire Date"
                  value={formatDate(teacher.hire_date)}
                />
                <DetailItem
                  label="Employment Status"
                  value={teacher.employment_status}
                />
              </div>
            </div>
          </div>
        ) : null}

        <div className="flex justify-end border-t border-slate-200 p-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
