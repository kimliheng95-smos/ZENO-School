import { useEffect, useState } from "react";
import { X, GraduationCap } from "lucide-react";

interface Department {
  id: number;
  name: string;
  code: string;
}

interface Major {
  id: number;
  department_id: number;
  name: string;
  code: string;
  description: string | null;
  duration_years: number;
  is_active: boolean;
  department?: Department | null;
}

interface MajorApiResponse {
  success: boolean;
  message: string;
  data: Major;
}

interface ViewMajorDetailsProps {
  majorId: number;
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

export default function ViewMajorDetails({
  majorId,
  onClose,
}: ViewMajorDetailsProps) {
  const [major, setMajor] = useState<Major | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMajor = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/majors/${majorId}`, {
          headers: { Accept: "application/json" },
        });

        if (!response.ok) {
          throw new Error("Unable to load major details.");
        }

        const result: MajorApiResponse = await response.json();

        if (!result.success) {
          throw new Error(result.message);
        }

        setMajor(result.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load major details.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMajor();
  }, [majorId]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Major Details</h2>

            <p className="text-sm text-slate-500">
              Major information from database.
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
            Loading major details...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="p-10 text-center text-sm text-red-600">{error}</div>
        )}

        {/* Details */}
        {!loading && !error && major && (
          <div className="space-y-6 p-5">
            {/* Major Header */}
            <div className="flex items-center gap-4 rounded-xl bg-slate-50 p-4">
              <div className="rounded-full bg-blue-100 p-4 text-blue-600">
                <GraduationCap size={28} />
              </div>

              <div className="min-w-0">
                <h3 className="font-bold text-slate-800">{major.name}</h3>

                <p className="mt-1 text-xs text-blue-600">{major.code}</p>
              </div>

              <span
                className={`ml-auto rounded-full px-3 py-1 text-xs font-medium ${
                  major.is_active
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {major.is_active ? "Active" : "Inactive"}
              </span>
            </div>

            {/* Major Information */}
            <section>
              <h3 className="mb-4 border-b border-slate-200 pb-2 font-semibold text-slate-800">
                Major Information
              </h3>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <DetailItem label="Major Name" value={major.name} />

                <DetailItem label="Major Code" value={major.code} />

                <DetailItem
                  label="Duration"
                  value={`${major.duration_years} Years`}
                />

                <DetailItem label="Description" value={major.description} />
              </div>
            </section>

            {/* Department Information */}
            <section>
              <h3 className="mb-4 border-b border-slate-200 pb-2 font-semibold text-slate-800">
                Department Information
              </h3>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <DetailItem
                  label="Department"
                  value={
                    major.department
                      ? `${major.department.name} (${major.department.code})`
                      : `Department ID: ${major.department_id}`
                  }
                />

                <DetailItem label="Department ID" value={major.department_id} />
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
