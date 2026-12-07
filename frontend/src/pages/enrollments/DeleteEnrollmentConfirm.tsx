import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";

interface DeleteEnrollmentConfirmProps {
  enrollmentId: number;
  studentName: string;
  onClose: () => void;
  onDeleted: () => void;
}

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

export default function DeleteEnrollmentConfirm({
  enrollmentId,
  studentName,
  onClose,
  onDeleted,
}: DeleteEnrollmentConfirmProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/enrollments/${enrollmentId}`, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to delete enrollment.");
      }

      onDeleted();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete enrollment.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-800">
            Delete Enrollment
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
            <AlertTriangle size={25} />
          </div>

          <h3 className="text-base font-semibold text-slate-800">
            Are you sure you want to delete this enrollment?
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            This enrollment belongs to{" "}
            <span className="font-semibold text-slate-700">{studentName}</span>.
            This action cannot be undone.
          </p>

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={loading}
            className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Deleting..." : "Delete Enrollment"}
          </button>
        </div>
      </div>
    </div>
  );
}
