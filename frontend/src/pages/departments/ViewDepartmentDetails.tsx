import { useEffect, useState } from "react";
import { X, Building2 } from "lucide-react";

interface Campus {
  id: number;
  name: string;
  code: string;
}

interface Department {
  id: number;
  campus_id: number;
  name: string;
  code: string;
  description: string | null;
  email: string | null;
  phone: string | null;
  is_active: boolean;
  campus?: Campus | null;
}

interface DepartmentApiResponse {
  success: boolean;
  message: string;
  data: Department;
}

interface CampusApiResponse {
  success: boolean;
  message: string;
  data: Campus[];
}

interface ViewDepartmentDetailsProps {
  departmentId: number;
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

export default function ViewDepartmentDetails({
  departmentId,
  onClose,
}: ViewDepartmentDetailsProps) {
  const [department, setDepartment] = useState<Department | null>(null);
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDepartment = async () => {
      try {
        setLoading(true);
        setError("");

        const [departmentResponse, campusResponse] = await Promise.all([
          fetch(`${API_URL}/departments/${departmentId}`, {
            headers: { Accept: "application/json" },
          }),
          fetch(`${API_URL}/campuses`, {
            headers: { Accept: "application/json" },
          }),
        ]);

        if (!departmentResponse.ok) {
          throw new Error("Unable to load department details.");
        }

        if (!campusResponse.ok) {
          throw new Error("Unable to load campuses.");
        }

        const departmentResult: DepartmentApiResponse =
          await departmentResponse.json();

        const campusResult: CampusApiResponse = await campusResponse.json();

        if (!departmentResult.success) {
          throw new Error(departmentResult.message);
        }

        if (!campusResult.success) {
          throw new Error(campusResult.message);
        }

        setDepartment(departmentResult.data);
        setCampuses(campusResult.data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load department details.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDepartment();
  }, [departmentId]);

  const getCampusName = (campusId: number) => {
    const campus = campuses.find((item) => item.id === campusId);

    return campus
      ? `${campus.name} (${campus.code})`
      : `Campus ID: ${campusId}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Department Details
            </h2>

            <p className="text-sm text-slate-500">
              Department information from database.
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
            Loading department details...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="p-10 text-center text-sm text-red-600">{error}</div>
        )}

        {/* Details */}
        {!loading && !error && department && (
          <div className="space-y-6 p-5">
            {/* Department Header */}
            <div className="flex items-center gap-4 rounded-xl bg-slate-50 p-4">
              <div className="rounded-full bg-blue-100 p-4 text-blue-600">
                <Building2 size={28} />
              </div>

              <div className="min-w-0">
                <h3 className="font-bold text-slate-800">{department.name}</h3>

                <p className="mt-1 text-xs text-blue-600">{department.code}</p>
              </div>

              <span
                className={`ml-auto rounded-full px-3 py-1 text-xs font-medium ${
                  department.is_active
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {department.is_active ? "Active" : "Inactive"}
              </span>
            </div>

            {/* Department Information */}
            <section>
              <h3 className="mb-4 border-b border-slate-200 pb-2 font-semibold text-slate-800">
                Department Information
              </h3>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <DetailItem label="Department Name" value={department.name} />

                <DetailItem label="Department Code" value={department.code} />

                <DetailItem label="Email" value={department.email} />

                <DetailItem label="Phone" value={department.phone} />

                <DetailItem
                  label="Description"
                  value={department.description}
                />
              </div>
            </section>

            {/* Campus Information */}
            <section>
              <h3 className="mb-4 border-b border-slate-200 pb-2 font-semibold text-slate-800">
                Campus Information
              </h3>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <DetailItem
                  label="Campus"
                  value={getCampusName(department.campus_id)}
                />

                <DetailItem label="Campus ID" value={department.campus_id} />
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
