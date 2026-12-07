import { useCallback, useEffect, useState } from "react";
import {
  FileSpreadsheet,
  Plus,
  Trash2,
  Edit,
  X,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Award,
} from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

interface CourseOffering {
  id: number;
  offering_code: string;
  section_name: string;
  course?: { name: string };
}

interface Exam {
  id: number;
  course_offering_id: number;
  name: string;
  exam_type: "quiz" | "assignment" | "midterm" | "final" | "practical";
  exam_date: string;
  start_time: string;
  end_time: string;
  max_score: number;
  room: string | null;
  status: "scheduled" | "ongoing" | "completed" | "cancelled";
  exam_results_count?: number;
  course_offering?: CourseOffering;
  courseOffering?: CourseOffering;
}

interface StudentGradeRow {
  student_id: number;
  student_code: string;
  student_name: string;
  score: string;
  remarks: string;
}

export default function Exams() {
  const { t } = useLanguage();
  const [exams, setExams] = useState<Exam[]>([]);
  const [offerings, setOfferings] = useState<CourseOffering[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Exam form modal
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Exam | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    course_offering_id: "",
    name: "",
    exam_type: "midterm",
    exam_date: new Date().toISOString().slice(0, 10),
    start_time: "09:00",
    end_time: "11:00",
    max_score: "100",
    room: "",
    status: "scheduled",
  });

  // Gradebook modal
  const [gradingExam, setGradingExam] = useState<Exam | null>(null);
  const [gradeRows, setGradeRows] = useState<StudentGradeRow[]>([]);
  const [loadingGrades, setLoadingGrades] = useState(false);
  const [savingGrades, setSavingGrades] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [examsRes, offRes] = await Promise.all([
        fetch(`${API_URL}/exams`, { headers: { Accept: "application/json" } }),
        fetch(`${API_URL}/course-offerings`, {
          headers: { Accept: "application/json" },
        }),
      ]);
      const examsJson = await examsRes.json();
      const offJson = await offRes.json();

      if (examsJson?.success) setExams(examsJson.data || []);
      if (offJson?.success) setOfferings(offJson.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load exams.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadData());
  }, [loadData]);

  const openAdd = () => {
    setEditing(null);
    setForm({
      course_offering_id: offerings[0]?.id ? String(offerings[0].id) : "",
      name: "",
      exam_type: "midterm",
      exam_date: new Date().toISOString().slice(0, 10),
      start_time: "09:00",
      end_time: "11:00",
      max_score: "100",
      room: "",
      status: "scheduled",
    });
    setShowModal(true);
  };

  const openEdit = (exam: Exam) => {
    setEditing(exam);
    setForm({
      course_offering_id: String(exam.course_offering_id),
      name: exam.name,
      exam_type: exam.exam_type,
      exam_date: exam.exam_date.slice(0, 10),
      start_time: exam.start_time.slice(0, 5),
      end_time: exam.end_time.slice(0, 5),
      max_score: String(exam.max_score),
      room: exam.room ?? "",
      status: exam.status,
    });
    setShowModal(true);
  };

  const handleSaveExam = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const url = editing
        ? `${API_URL}/exams/${editing.id}`
        : `${API_URL}/exams`;
      const method = editing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          ...form,
          course_offering_id: Number(form.course_offering_id),
          max_score: Number(form.max_score),
        }),
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to save exam.");
      }

      setShowModal(false);
      setMessage(editing ? "Exam updated successfully." : "Exam created successfully.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save exam.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this exam?")) return;
    setError("");
    try {
      const res = await fetch(`${API_URL}/exams/${id}`, {
        method: "DELETE",
        headers: { Accept: "application/json" },
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to delete exam.");
      }
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete exam.");
    }
  };

  const openGradebook = async (exam: Exam) => {
    setGradingExam(exam);
    setLoadingGrades(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/exams/${exam.id}`, {
        headers: { Accept: "application/json" },
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to load exam details.");
      }

      const data = result.data;
      const offering = data.course_offering ?? data.courseOffering;
      const enrollments = (offering?.enrollments || []).filter(
        (en: { status: string; student?: unknown }) =>
          en.status === "enrolled" && en.student,
      );
      const existingResults = new Map<
        number,
        { score: number; remarks: string | null }
      >();
      for (const r of data.exam_results || data.examResults || []) {
        existingResults.set(r.student_id, {
          score: r.score,
          remarks: r.remarks,
        });
      }

      const rows: StudentGradeRow[] = enrollments.map(
        (en: {
          student_id: number;
          student: { student_code: string; first_name: string; last_name: string };
        }) => {
          const existing = existingResults.get(en.student_id);
          return {
            student_id: en.student_id,
            student_code: en.student.student_code,
            student_name: `${en.student.first_name} ${en.student.last_name}`.trim(),
            score: existing ? String(existing.score) : "",
            remarks: existing?.remarks ?? "",
          };
        },
      );

      setGradeRows(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load gradebook.");
    } finally {
      setLoadingGrades(false);
    }
  };

  const handleSaveGrades = async () => {
    if (!gradingExam) return;
    const validRows = gradeRows.filter((r) => r.score !== "");
    if (validRows.length === 0) return;

    setSavingGrades(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/exams/${gradingExam.id}/results`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          results: validRows.map((r) => ({
            student_id: r.student_id,
            score: Number(r.score),
            remarks: r.remarks || null,
          })),
        }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to save exam results.");
      }

      setGradingExam(null);
      setMessage("Exam scores saved successfully.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save exam results.");
    } finally {
      setSavingGrades(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            {t("exams_title")}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {t("exams_subtitle")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            {t("refresh")}
          </button>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus size={16} />
            {t("schedule_exam")}
          </button>
        </div>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 size={18} />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading exams...
          </div>
        ) : exams.length === 0 ? (
          <div className="p-12 text-center">
            <FileSpreadsheet size={32} className="mx-auto text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-600">
              No exams scheduled yet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">{t("exam_name")}</th>
                  <th className="px-5 py-3.5">{t("nav_courses")}</th>
                  <th className="px-5 py-3.5">{t("type")}</th>
                  <th className="px-5 py-3.5">{t("date")}</th>
                  <th className="px-5 py-3.5">{t("max_score")}</th>
                  <th className="px-5 py-3.5">{t("status")}</th>
                  <th className="px-5 py-3.5 text-right">{t("actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {exams.map((exam) => {
                  const off = exam.courseOffering ?? exam.course_offering;
                  return (
                    <tr key={exam.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-semibold text-slate-800">
                        {exam.name}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {off?.course?.name ?? "Course"} ({off?.offering_code})
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium capitalize text-indigo-700">
                          {exam.exam_type}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {exam.exam_date.slice(0, 10)} •{" "}
                        {exam.start_time.slice(0, 5)}–{exam.end_time.slice(0, 5)}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-700">
                        {exam.max_score}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-700">
                          {exam.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openGradebook(exam)}
                            className="flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                          >
                            <Award size={14} />
                            {t("grades")}
                          </button>
                          <button
                            onClick={() => openEdit(exam)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-600"
                          >
                            <Edit size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete(exam.id)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Exam Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-bold text-slate-800">
                {editing ? "Edit Exam" : "Schedule New Exam"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveExam} className="space-y-4 p-6">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Course Offering *
                </label>
                <select
                  required
                  value={form.course_offering_id}
                  onChange={(e) =>
                    setForm({ ...form, course_offering_id: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                >
                  <option value="">Select offering...</option>
                  {offerings.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.offering_code} — {o.course?.name ?? "Course"}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Exam Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Midterm Exam"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Type *
                  </label>
                  <select
                    value={form.exam_type}
                    onChange={(e) =>
                      setForm({ ...form, exam_type: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm capitalize outline-none focus:border-blue-500"
                  >
                    <option value="quiz">Quiz</option>
                    <option value="assignment">Assignment</option>
                    <option value="midterm">Midterm</option>
                    <option value="final">Final</option>
                    <option value="practical">Practical</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.exam_date}
                    onChange={(e) =>
                      setForm({ ...form, exam_date: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Start *
                  </label>
                  <input
                    type="time"
                    required
                    value={form.start_time}
                    onChange={(e) =>
                      setForm({ ...form, start_time: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    End *
                  </label>
                  <input
                    type="time"
                    required
                    value={form.end_time}
                    onChange={(e) =>
                      setForm({ ...form, end_time: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Max Score *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={form.max_score}
                    onChange={(e) =>
                      setForm({ ...form, max_score: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Room
                  </label>
                  <input
                    type="text"
                    value={form.room}
                    onChange={(e) => setForm({ ...form, room: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm capitalize outline-none focus:border-blue-500"
                  >
                    <option value="scheduled">Scheduled</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Exam"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Gradebook Modal */}
      {gradingExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  Gradebook: {gradingExam.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Max Score: {gradingExam.max_score}
                </p>
              </div>
              <button
                onClick={() => setGradingExam(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6">
              {loadingGrades ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  Loading enrolled students...
                </p>
              ) : gradeRows.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  No enrolled students in this course offering.
                </p>
              ) : (
                <div className="space-y-3">
                  {gradeRows.map((row) => (
                    <div
                      key={row.student_id}
                      className="grid grid-cols-1 items-center gap-3 rounded-lg border border-slate-200 p-3 sm:grid-cols-12"
                    >
                      <div className="sm:col-span-5">
                        <p className="text-sm font-semibold text-slate-800">
                          {row.student_name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {row.student_code}
                        </p>
                      </div>
                      <div className="sm:col-span-3">
                        <input
                          type="number"
                          min={0}
                          max={gradingExam.max_score}
                          step="0.01"
                          placeholder="Score"
                          value={row.score}
                          onChange={(e) =>
                            setGradeRows((prev) =>
                              prev.map((r) =>
                                r.student_id === row.student_id
                                  ? { ...r, score: e.target.value }
                                  : r,
                              ),
                            )
                          }
                          className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm outline-none focus:border-blue-500"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <input
                          type="text"
                          placeholder="Remarks"
                          value={row.remarks}
                          onChange={(e) =>
                            setGradeRows((prev) =>
                              prev.map((r) =>
                                r.student_id === row.student_id
                                  ? { ...r, remarks: e.target.value }
                                  : r,
                              ),
                            )
                          }
                          className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setGradingExam(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleSaveGrades}
                  disabled={savingGrades || gradeRows.length === 0}
                  className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {savingGrades ? "Saving..." : "Save Scores"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
