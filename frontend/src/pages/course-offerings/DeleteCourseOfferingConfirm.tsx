import { useState } from "react";
import { AlertTriangle, X, Trash2 } from "lucide-react";

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

interface Props {
  offering: {
    id: number;
    offering_code: string;
    section_name: string;
  };
  onClose: () => void;
  onSuccess: () => void;
}

export default function DeleteCourseOfferingConfirm({
  offering,
  onClose,
  onSuccess,
}: Props) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    try {
      setDeleting(true);
      setError("");

      const response = await fetch(
        `${API_URL}/course-offerings/${offering.id}`,
        {
          method: "DELETE",
          headers: {
            Accept: "application/json",
          },
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to delete course offering.");
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete course offering.",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-red-100 p-3 text-red-600">
              <AlertTriangle size={24} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Delete Course Offering
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Please confirm this action.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        <div className="my-5 rounded-lg border border-red-100 bg-red-50 p-4">
          <p className="text-sm text-slate-700">
            Are you sure you want to delete this course offering?
          </p>

          <div className="mt-3">
            <p className="font-semibold text-slate-800">
              {offering.offering_code}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Section {offering.section_name}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <p className="mb-5 text-xs text-slate-500">
          This action cannot be undone. Offerings with related records cannot be
          deleted.
        </p>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 size={17} />
            {deleting ? "Deleting..." : "Delete Offering"}
          </button>
        </div>
      </div>
    </div>
  );
}
