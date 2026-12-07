import { useEffect, useState } from "react";
import { X, GraduationCap } from "lucide-react";

interface Major {
  id: number;
  name: string;
  code: string;
}

interface AcademicYear {
  id: number;
  name: string;
  is_current: boolean;
}

interface Semester {
  id: number;
  name: string;
  semester_number: number;
  is_current: boolean;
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
  major?: Major | null;
  academic_year?: AcademicYear | null;
  semester?: Semester | null;
}

interface ClassApiResponse {
  success: boolean;
  message: string;
  data: UniversityClass;
}

interface ViewClassDetailsProps {
  classId: number;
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

export default function ViewClassDetails({
  classId,
  onClose,
}: ViewClassDetailsProps) {
  const [classData, setClassData] = useState<UniversityClass | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchClass = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/classes/${classId}`, {
          headers: { Accept: "application/json" },
        });

        if (!response.ok) {
          throw new Error("Unable to load class details.");
        }

        const result: ClassApiResponse = await response.json();

        if (!result.success) {
          throw new Error(result.message);
        }

        setClassData(result.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load class details.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchClass();
  }, [classId]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Class Details</h2>

            <p className="text-sm text-slate-500">
              Class information from database.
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

        {/* Loading */}
        {loading && (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading class details...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="p-10 text-center text-sm text-red-600">{error}</div>
        )}

        {/* Details */}
        {!loading && !error && classData && (
          <div className="space-y-6 p-5">
            {/* Class Header */}
            <div className="flex items-center gap-4 rounded-xl bg-slate-50 p-4">
              <div className="rounded-full bg-blue-100 p-4 text-blue-600">
                <GraduationCap size={28} />
              </div>

              <div className="min-w-0">
                <h3 className="font-bold text-slate-800">{classData.name}</h3>

                <p className="mt-1 text-xs text-blue-600">{classData.code}</p>
              </div>

              <span
                className={`ml-auto rounded-full px-3 py-1 text-xs font-medium ${
                  classData.is_active
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {classData.is_active ? "Active" : "Inactive"}
              </span>
            </div>

            {/* Class Information */}
            <section>
              <h3 className="mb-4 border-b border-slate-200 pb-2 font-semibold text-slate-800">
                Class Information
              </h3>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <DetailItem label="Class Name" value={classData.name} />

                <DetailItem label="Class Code" value={classData.code} />

                <DetailItem
                  label="Year Level"
                  value={`Year ${classData.year_level}`}
                />

                <DetailItem
                  label="Capacity"
                  value={`${classData.capacity} Students`}
                />

                <DetailItem label="Room" value={classData.room} />

                <DetailItem label="Schedule" value={classData.schedule} />
              </div>
            </section>

            {/* Major Information */}
            <section>
              <h3 className="mb-4 border-b border-slate-200 pb-2 font-semibold text-slate-800">
                Major Information
              </h3>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <DetailItem
                  label="Major"
                  value={
                    classData.major
                      ? `${classData.major.name} (${classData.major.code})`
                      : `Major ID: ${classData.major_id}`
                  }
                />

                <DetailItem label="Major ID" value={classData.major_id} />
              </div>
            </section>

            {/* Academic Information */}
            <section>
              <h3 className="mb-4 border-b border-slate-200 pb-2 font-semibold text-slate-800">
                Academic Information
              </h3>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <DetailItem
                  label="Academic Year"
                  value={
                    classData.academic_year?.name ??
                    `Academic Year ID: ${classData.academic_year_id}`
                  }
                />

                <DetailItem
                  label="Semester"
                  value={
                    classData.semester?.name ??
                    `Semester ID: ${classData.semester_id}`
                  }
                />

                <DetailItem
                  label="Academic Year ID"
                  value={classData.academic_year_id}
                />

                <DetailItem label="Semester ID" value={classData.semester_id} />
              </div>
            </section>

            {/* Footer */}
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
