import { useEffect, useState } from "react";
import { X, CalendarDays, Clock, CheckCircle2 } from "lucide-react";

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

interface Props {
  academicYearId: number;
  onClose: () => void;
}

interface AcademicYear {
  id: number;
  name: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

interface ApiResponse {
  success: boolean;
  message: string;
  data?: AcademicYear;
}

export default function ViewAcademicYearDetails({
  academicYearId,
  onClose,
}: Props) {
  const [academicYear, setAcademicYear] = useState<AcademicYear | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const response = await fetch(
          `${API_URL}/academic-years/${academicYearId}`,
          {
            headers: {
              Accept: "application/json",
            },
          },
        );

        const result: ApiResponse = await response.json();

        if (!response.ok || !result.success || !result.data) {
          throw new Error(
            result.message || "Failed to retrieve academic year details.",
          );
        }

        setAcademicYear(result.data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load academic year details.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [academicYearId]);

  const formatDate = (date: string) => {
    if (!date) return "-";

    return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(
      "en-GB",
      {
        day: "2-digit",
        month: "long",
        year: "numeric",
      },
    );
  };

  const formatDateTime = (date?: string) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <CalendarDays size={22} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Academic Year Details
              </h2>
              <p className="text-sm text-slate-500">
                View academic year information.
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

        <div className="px-6 py-6">
          {loading ? (
            <div className="py-10 text-center text-sm text-slate-500">
              Loading academic year details...
            </div>
          ) : error ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          ) : academicYear ? (
            <div className="space-y-5">
              <div className="rounded-xl bg-blue-50 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                  Academic Year
                </p>
                <h3 className="mt-2 text-2xl font-bold text-slate-800">
                  {academicYear.name}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  ID: #{academicYear.id}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center gap-2 text-slate-500">
                    <CalendarDays size={17} />
                    <span className="text-xs font-medium">Start Date</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-800">
                    {formatDate(academicYear.start_date)}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center gap-2 text-slate-500">
                    <CalendarDays size={17} />
                    <span className="text-xs font-medium">End Date</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-800">
                    {formatDate(academicYear.end_date)}
                  </p>
                </div>
              </div>

              <div className="space-y-3 rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">
                    Current Academic Year
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      academicYear.is_current
                        ? "bg-blue-100 text-blue-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {academicYear.is_current ? "Current" : "Not Current"}
                  </span>
                </div>

                <div className="border-t border-slate-100" />

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Status</span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      academicYear.is_active
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {academicYear.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>

              <div className="space-y-3 rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-slate-500">
                  <Clock size={16} />
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Record Information
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-slate-500">Created At</span>
                  <span className="text-right font-medium text-slate-700">
                    {formatDateTime(academicYear.created_at)}
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-slate-500">Updated At</span>
                  <span className="text-right font-medium text-slate-700">
                    {formatDateTime(academicYear.updated_at)}
                  </span>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <CheckCircle2 size={17} />
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
