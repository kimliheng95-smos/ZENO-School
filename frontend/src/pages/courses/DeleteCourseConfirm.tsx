import { useState } from "react";
import { X, Trash2, AlertTriangle } from "lucide-react";

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

interface Props {
  courseId: number;
  courseName: string;
  onClose: () => void;
  onDeleted: () => void;
}

interface ApiResponse {
  success: boolean;
  message: string;
}

export default function DeleteCourseConfirm({
  courseId,
  courseName,
  onClose,
  onDeleted,
}: Props) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setDeleting(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/courses/${courseId}`, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
        },
      });

      const result: ApiResponse = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Failed to delete course.");
        return;
      }

      onDeleted();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to connect to the server.",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <h2 className="text-lg font-bold text-slate-800">Delete Course</h2>

          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
            <AlertTriangle size={28} />
          </div>

          <h3 className="text-center text-lg font-semibold text-slate-800">
            Are you sure?
          </h3>

          <p className="mt-2 text-center text-sm text-slate-500">
            You are about to delete this course:
          </p>

          <p className="mt-3 rounded-lg bg-slate-50 p-3 text-center text-sm font-semibold text-slate-800">
            {courseName}
          </p>

          <p className="mt-3 text-center text-xs text-slate-500">
            This action cannot be undone.
          </p>

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {error && (
            <p className="mt-2 text-xs text-slate-500">
              If this course has related course offerings, it cannot be deleted.
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 size={17} />
            {deleting ? "Deleting..." : "Delete Course"}
          </button>
        </div>
      </div>
    </div>
  );
}
