import { useEffect, useState } from "react";
import { X, CalendarDays } from "lucide-react";

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

interface Props {
  semesterId: number;
  onClose: () => void;
}

interface Semester {
  id: number;
  academic_year_id: number;
  name: string;
  semester_number: number;
  start_date: string;
  end_date: string;
  is_current: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  academic_year?: {
    id: number;
    name: string;
  };
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: Semester;
}

export default function ViewSemesterDetails({ semesterId, onClose }: Props) {
  const [semester, setSemester] = useState<Semester | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSemester = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/semesters/${semesterId}`, {
          headers: {
            Accept: "application/json",
          },
        });

        const result: ApiResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to retrieve semester.");
        }

        setSemester(result.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load semester.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSemester();
  }, [semesterId]);

  const formatDate = (date?: string) => {
    if (!date) return "—";

    return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(
      "en-GB",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      },
    );
  };

  const formatDateTime = (date?: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const detailClass = "rounded-lg border border-slate-200 bg-slate-50 p-4";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <CalendarDays size={22} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Semester Details
              </h2>
              <p className="text-sm text-slate-500">
                View complete semester information.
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
        <div className="px-6 py-6">
          {loading && (
            <div className="py-12 text-center text-sm text-slate-500">
              Loading semester details...
            </div>
          )}

          {!loading && error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          {!loading && !error && semester && (
            <div className="space-y-5">
              {/* Basic Information */}
              <div>
                <h3 className="mb-3 text-sm font-semibold text-slate-800">
                  Basic Information
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className={detailClass}>
                    <p className="text-xs text-slate-500">Semester ID</p>
                    <p className="mt-1 font-semibold text-slate-800">
                      #{semester.id}
                    </p>
                  </div>

                  <div className={detailClass}>
                    <p className="text-xs text-slate-500">Semester Name</p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {semester.name}
                    </p>
                  </div>

                  <div className={detailClass}>
                    <p className="text-xs text-slate-500">Semester Number</p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {semester.semester_number}
                    </p>
                  </div>

                  <div className={detailClass}>
                    <p className="text-xs text-slate-500">Academic Year</p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {semester.academic_year?.name ?? "—"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Schedule */}
              <div>
                <h3 className="mb-3 text-sm font-semibold text-slate-800">
                  Semester Period
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className={detailClass}>
                    <p className="text-xs text-slate-500">Start Date</p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {formatDate(semester.start_date)}
                    </p>
                  </div>

                  <div className={detailClass}>
                    <p className="text-xs text-slate-500">End Date</p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {formatDate(semester.end_date)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Status */}
              <div>
                <h3 className="mb-3 text-sm font-semibold text-slate-800">
                  Status
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className={detailClass}>
                    <p className="text-xs text-slate-500">Current Semester</p>
                    <span
                      className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                        semester.is_current
                          ? "bg-blue-100 text-blue-700"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {semester.is_current ? "Current" : "No"}
                    </span>
                  </div>

                  <div className={detailClass}>
                    <p className="text-xs text-slate-500">Active Status</p>
                    <span
                      className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                        semester.is_active
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {semester.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Timestamps */}
              <div>
                <h3 className="mb-3 text-sm font-semibold text-slate-800">
                  Record Information
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className={detailClass}>
                    <p className="text-xs text-slate-500">Created At</p>
                    <p className="mt-1 text-sm font-medium text-slate-800">
                      {formatDateTime(semester.created_at)}
                    </p>
                  </div>

                  <div className={detailClass}>
                    <p className="text-xs text-slate-500">Updated At</p>
                    <p className="mt-1 text-sm font-medium text-slate-800">
                      {formatDateTime(semester.updated_at)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
