import { useEffect, useState } from "react";
import { X, CalendarDays } from "lucide-react";

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

interface Props {
  semesterId: number;
  onClose: () => void;
  onUpdated: () => void;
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
}

interface AcademicYear {
  id: number;
  name: string;
  is_active: boolean;
}

interface ApiResponse {
  success: boolean;
  message: string;
  data?: Semester;
  errors?: Record<string, string[]>;
}

interface AcademicYearApiResponse {
  success: boolean;
  message: string;
  data: AcademicYear[];
}

export default function EditSemesterForm({
  semesterId,
  onClose,
  onUpdated,
}: Props) {
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [academicYearId, setAcademicYearId] = useState("");
  const [name, setName] = useState("");
  const [semesterNumber, setSemesterNumber] = useState("1");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isCurrent, setIsCurrent] = useState(false);
  const [isActive, setIsActive] = useState(true);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string[]>
  >({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [semesterResponse, yearsResponse] = await Promise.all([
          fetch(`${API_URL}/semesters/${semesterId}`, {
            headers: { Accept: "application/json" },
          }),
          fetch(`${API_URL}/academic-years`, {
            headers: { Accept: "application/json" },
          }),
        ]);

        if (!semesterResponse.ok || !yearsResponse.ok) {
          throw new Error("Failed to retrieve semester information.");
        }

        const semesterResult: ApiResponse = await semesterResponse.json();
        const yearsResult: AcademicYearApiResponse = await yearsResponse.json();

        if (
          !semesterResult.success ||
          !semesterResult.data ||
          !yearsResult.success
        ) {
          throw new Error(
            semesterResult.message ||
              yearsResult.message ||
              "Failed to load data.",
          );
        }

        const semester = semesterResult.data;

        setAcademicYears(
          yearsResult.data.filter(
            (year) => year.is_active || year.id === semester.academic_year_id,
          ),
        );

        setAcademicYearId(String(semester.academic_year_id));
        setName(semester.name);
        setSemesterNumber(String(semester.semester_number));
        setStartDate(semester.start_date.slice(0, 10));
        setEndDate(semester.end_date.slice(0, 10));
        setIsCurrent(semester.is_current);
        setIsActive(semester.is_active);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load semester information.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [semesterId]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setSubmitting(true);
    setError("");
    setValidationErrors({});

    try {
      const response = await fetch(`${API_URL}/semesters/${semesterId}`, {
        method: "PUT",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          academic_year_id: Number(academicYearId),
          name: name.trim(),
          semester_number: Number(semesterNumber),
          start_date: startDate,
          end_date: endDate,
          is_current: isCurrent,
          is_active: isActive,
        }),
      });

      const result: ApiResponse = await response.json();

      if (!response.ok || !result.success) {
        if (response.status === 422 && result.errors) {
          setValidationErrors(result.errors);
          setError(result.message || "Please check your information.");
        } else {
          setError(result.message || "Failed to update semester.");
        }
        return;
      }

      onUpdated();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to connect to the server.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getFieldError = (field: string) => {
    return validationErrors[field]?.[0];
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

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
                Edit Semester
              </h2>
              <p className="text-sm text-slate-500">
                Update semester information.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        {loading ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500">
            Loading semester...
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="space-y-5 px-6 py-6">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              {/* Academic Year */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Academic Year *
                </label>

                <select
                  value={academicYearId}
                  onChange={(e) => setAcademicYearId(e.target.value)}
                  required
                  className={inputClass}
                >
                  <option value="">Select Academic Year</option>

                  {academicYears.map((year) => (
                    <option key={year.id} value={year.id}>
                      {year.name}
                    </option>
                  ))}
                </select>

                {getFieldError("academic_year_id") && (
                  <p className="mt-1 text-xs text-red-500">
                    {getFieldError("academic_year_id")}
                  </p>
                )}
              </div>

              {/* Name and Number */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Semester Name *
                  </label>

                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={50}
                    required
                    className={inputClass}
                  />

                  {getFieldError("name") && (
                    <p className="mt-1 text-xs text-red-500">
                      {getFieldError("name")}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Semester Number *
                  </label>

                  <input
                    type="number"
                    value={semesterNumber}
                    onChange={(e) => setSemesterNumber(e.target.value)}
                    min={1}
                    max={10}
                    required
                    className={inputClass}
                  />

                  {getFieldError("semester_number") && (
                    <p className="mt-1 text-xs text-red-500">
                      {getFieldError("semester_number")}
                    </p>
                  )}
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Start Date *
                  </label>

                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                    className={inputClass}
                  />

                  {getFieldError("start_date") && (
                    <p className="mt-1 text-xs text-red-500">
                      {getFieldError("start_date")}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    End Date *
                  </label>

                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    min={startDate || undefined}
                    required
                    className={inputClass}
                  />

                  {getFieldError("end_date") && (
                    <p className="mt-1 text-xs text-red-500">
                      {getFieldError("end_date")}
                    </p>
                  )}
                </div>
              </div>

              {/* Status */}
              <div className="space-y-4 rounded-xl border border-slate-200 p-4">
                <label className="flex cursor-pointer items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-700">
                      Current Semester
                    </p>
                    <p className="text-xs text-slate-500">
                      Mark this as the current semester.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={isCurrent}
                    onChange={(e) => setIsCurrent(e.target.checked)}
                    className="h-4 w-4 accent-blue-600"
                  />
                </label>

                <div className="border-t border-slate-200" />

                <label className="flex cursor-pointer items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-700">
                      Active Status
                    </p>
                    <p className="text-xs text-slate-500">
                      Allow this semester to be used.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 accent-blue-600"
                  />
                </label>
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CalendarDays size={17} />
                {submitting ? "Updating..." : "Update Semester"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
