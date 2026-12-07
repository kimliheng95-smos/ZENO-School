import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  XCircle,
  Clock,
  FileCheck2,
  Save,
  RefreshCw,
  AlertCircle,
  Users,
  FileDown,
} from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

type AttendanceStatus = "present" | "absent" | "late" | "excused";

interface CourseOffering {
  id: number;
  offering_code: string;
  section_name: string;
  course?: { course_code: string; name: string };
  teacher?: { first_name: string; last_name: string };
  student_class?: { name: string; code: string };
  studentClass?: { name: string; code: string };
}

interface EnrollmentItem {
  id: number;
  student_id: number;
  course_offering_id: number;
  status: string;
  student?: {
    id: number;
    student_code: string;
    first_name: string;
    last_name: string;
  };
}

interface AttendanceRecord {
  id?: number;
  student_id: number;
  student_code: string;
  student_name: string;
  status: AttendanceStatus;
  remarks: string;
}

export default function AttendancePage() {
  const { lang, t } = useLanguage();
  const [offerings, setOfferings] = useState<CourseOffering[]>([]);
  const [selectedOfferingId, setSelectedOfferingId] = useState<number | "">("");
  const [attendanceDate, setAttendanceDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loadingOfferings, setLoadingOfferings] = useState(true);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/course-offerings`, {
      headers: { Accept: "application/json" },
    })
      .then((res) => res.json())
      .then((result) => {
        if (!active) return;
        if (result?.success && Array.isArray(result.data)) {
          setOfferings(result.data);
          if (result.data.length > 0) {
            setSelectedOfferingId(result.data[0].id);
          }
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load course offerings.",
        );
      })
      .finally(() => {
        if (active) setLoadingOfferings(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const loadSessionAttendance = useCallback(async () => {
    if (!selectedOfferingId || !attendanceDate) return;
    setLoadingRecords(true);
    setError("");
    setMessage("");

    try {
      const [enrollRes, attRes] = await Promise.all([
        fetch(`${API_URL}/enrollments`, {
          headers: { Accept: "application/json" },
        }),
        fetch(
          `${API_URL}/attendances?course_offering_id=${selectedOfferingId}&attendance_date=${attendanceDate}`,
          { headers: { Accept: "application/json" } },
        ),
      ]);

      const enrollJson = await enrollRes.json();
      const attJson = await attRes.json();

      const enrolledStudents: EnrollmentItem[] = (enrollJson?.data || []).filter(
        (e: EnrollmentItem) =>
          e.course_offering_id === Number(selectedOfferingId) &&
          e.status === "enrolled" &&
          e.student,
      );

      const existingMap = new Map<number, { status: AttendanceStatus; remarks: string }>();
      for (const att of attJson?.data || []) {
        existingMap.set(att.student_id, {
          status: att.status,
          remarks: att.remarks ?? "",
        });
      }

      const merged: AttendanceRecord[] = enrolledStudents.map((e) => {
        const existing = existingMap.get(e.student_id);
        return {
          student_id: e.student_id,
          student_code: e.student?.student_code ?? "",
          student_name: `${e.student?.first_name ?? ""} ${e.student?.last_name ?? ""}`.trim(),
          status: existing?.status ?? "present",
          remarks: existing?.remarks ?? "",
        };
      });

      setRecords(merged);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load attendance sheet.",
      );
    } finally {
      setLoadingRecords(false);
    }
  }, [selectedOfferingId, attendanceDate]);

  useEffect(() => {
    if (selectedOfferingId) {
      void Promise.resolve().then(() => loadSessionAttendance());
    }
  }, [selectedOfferingId, attendanceDate, loadSessionAttendance]);

  const markAll = (status: AttendanceStatus) => {
    setRecords((prev) => prev.map((r) => ({ ...r, status })));
  };

  const updateRecord = (
    studentId: number,
    patch: Partial<Pick<AttendanceRecord, "status" | "remarks">>,
  ) => {
    setRecords((prev) =>
      prev.map((r) => (r.student_id === studentId ? { ...r, ...patch } : r)),
    );
  };

  const handleSave = async () => {
    if (!selectedOfferingId || records.length === 0) return;
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const res = await fetch(`${API_URL}/attendances`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          course_offering_id: Number(selectedOfferingId),
          attendance_date: attendanceDate,
          records: records.map((r) => ({
            student_id: r.student_id,
            status: r.status,
            remarks: r.remarks || null,
          })),
        }),
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to save attendance.");
      }

      setMessage("Attendance sheet saved successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save attendance.");
    } finally {
      setSaving(false);
    }
  };

  const counts = {
    present: records.filter((r) => r.status === "present").length,
    absent: records.filter((r) => r.status === "absent").length,
    late: records.filter((r) => r.status === "late").length,
    excused: records.filter((r) => r.status === "excused").length,
  };

  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const handleExportPdf = (mode: "all" | "absent") => {
    const selectedOffering = offerings.find(
      (o) => o.id === Number(selectedOfferingId),
    );
    const targetRecords =
      mode === "absent"
        ? records.filter((r) => r.status === "absent")
        : records;

    if (!selectedOffering || targetRecords.length === 0) {
      setError(
        mode === "absent"
          ? "No absent students to export for this session."
          : "No attendance records to export.",
      );
      return;
    }

    setError("");
    const isKm = lang === "km";
    const classInfo =
      selectedOffering.studentClass ?? selectedOffering.student_class;
    const teacherName = selectedOffering.teacher
      ? `${selectedOffering.teacher.first_name} ${selectedOffering.teacher.last_name}`
      : isKm
        ? "មិនទាន់កំណត់"
        : "TBA";

    const statusLabelMap: Record<AttendanceStatus, string> = isKm
      ? {
          present: "មករៀន",
          absent: "អវត្តមាន",
          late: "មកយឺត",
          excused: "សុំច្បាប់",
        }
      : {
          present: "Present",
          absent: "Absent",
          late: "Late",
          excused: "Excused",
        };

    const rowsHtml = targetRecords
      .map(
        (rec, idx) => `
        <tr>
          <td style="text-align:center;">${idx + 1}</td>
          <td>${escapeHtml(rec.student_code)}</td>
          <td>${escapeHtml(rec.student_name)}</td>
          <td style="text-align:center;font-weight:600;${
            rec.status === "absent" ? "color:#dc2626;" : ""
          }">${escapeHtml(statusLabelMap[rec.status])}</td>
          <td>${escapeHtml(rec.remarks || "—")}</td>
        </tr>`,
      )
      .join("");

    const summaryHtml =
      mode === "absent"
        ? isKm
          ? `<span><strong>សិស្សសរុបក្នុងថ្នាក់៖</strong> ${records.length}</span>
             <span style="color:#dc2626;"><strong>អវត្តមានសរុប៖</strong> ${targetRecords.length}</span>`
          : `<span><strong>Total Students in Class:</strong> ${records.length}</span>
             <span style="color:#dc2626;"><strong>Total Absent:</strong> ${targetRecords.length}</span>`
        : isKm
          ? `<span><strong>សរុប៖</strong> ${records.length}</span>
             <span><strong>មករៀន៖</strong> ${counts.present}</span>
             <span><strong>អវត្តមាន៖</strong> ${counts.absent}</span>
             <span><strong>មកយឺត៖</strong> ${counts.late}</span>
             <span><strong>សុំច្បាប់៖</strong> ${counts.excused}</span>`
          : `<span><strong>Total:</strong> ${records.length}</span>
             <span><strong>Present:</strong> ${counts.present}</span>
             <span><strong>Absent:</strong> ${counts.absent}</span>
             <span><strong>Late:</strong> ${counts.late}</span>
             <span><strong>Excused:</strong> ${counts.excused}</span>`;

    const reportTitle = isKm
      ? "សាកលវិទ្យាល័យ ZENO (ZENO University)"
      : "ZENO University";

    const reportSubtitle =
      mode === "absent"
        ? isKm
          ? "របាយការណ៍វត្តមានសិស្សអវត្តមាន"
          : "Absent Students Attendance Report"
        : isKm
          ? "តារាងវត្តមានសិស្សប្រចាំថ្ងៃ"
          : "Student Attendance Sheet";

    const labels = isKm
      ? {
          course: "មុខវិជ្ជា៖",
          date: "ថ្ងៃ ខែ ឆ្នាំ៖",
          className: "ថ្នាក់រៀន៖",
          instructor: "គ្រូបង្រៀន៖",
          no: "ល.រ",
          code: "លេខកូដសិស្ស",
          name: "ឈ្មោះសិស្ស",
          status: "ស្ថានភាព",
          remarks: "កំណត់សម្គាល់",
          sigInstructor: "ហត្ថលេខាគ្រូបង្រៀន",
          sigOffice: "ការិយាល័យសិក្សា",
        }
      : {
          course: "Course:",
          date: "Date:",
          className: "Class:",
          instructor: "Instructor:",
          no: "#",
          code: "Student Code",
          name: "Student Name",
          status: "Status",
          remarks: "Remarks",
          sigInstructor: "Instructor Signature",
          sigOffice: "Academic Office",
        };

    const printWin = window.open("", "_blank", "width=900,height=700");
    if (!printWin) {
      setError("Please allow pop-ups to export the attendance PDF.");
      return;
    }

    printWin.document.write(`<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(reportSubtitle)} - ${escapeHtml(selectedOffering.offering_code)} (${escapeHtml(attendanceDate)})</title>
  <style>
    @page { size: A4; margin: 16mm; }
    body { font-family: "Khmer OS Battambang", "Noto Sans Khmer", Arial, sans-serif; color: #1e293b; margin: 0; }
    .header { text-align: center; border-bottom: 2px solid #1e293b; padding-bottom: 12px; margin-bottom: 16px; }
    .header h1 { margin: 0; font-size: 20px; }
    .header p { margin: 4px 0 0; font-size: 13px; color: #475569; }
    .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; margin-bottom: 14px; font-size: 13px; }
    .summary { display: flex; flex-wrap: wrap; gap: 16px; margin-bottom: 14px; font-size: 12px; background: #f8fafc; padding: 8px 12px; border: 1px solid #cbd5e1; border-radius: 6px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { border: 1px solid #94a3b8; padding: 7px 10px; text-align: left; }
    th { background: #f1f5f9; font-weight: 700; font-size: 12px; }
    .footer { margin-top: 32px; display: flex; justify-content: space-between; font-size: 13px; }
    .sig { width: 220px; text-align: center; border-top: 1px solid #475569; padding-top: 6px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>${escapeHtml(reportTitle)}</h1>
    <p>${escapeHtml(reportSubtitle)}</p>
  </div>
  <div class="meta">
    <div><strong>${escapeHtml(labels.course)}</strong> ${escapeHtml(selectedOffering.course?.name ?? "Course")} (${escapeHtml(selectedOffering.offering_code)})</div>
    <div><strong>${escapeHtml(labels.date)}</strong> ${escapeHtml(attendanceDate)}</div>
    <div><strong>${escapeHtml(labels.className)}</strong> ${escapeHtml(classInfo ? `${classInfo.name} (${classInfo.code})` : selectedOffering.section_name)}</div>
    <div><strong>${escapeHtml(labels.instructor)}</strong> ${escapeHtml(teacherName)}</div>
  </div>
  <div class="summary">
    ${summaryHtml}
  </div>
  <table>
    <thead>
      <tr>
        <th style="width:45px;text-align:center;">${escapeHtml(labels.no)}</th>
        <th style="width:130px;">${escapeHtml(labels.code)}</th>
        <th>${escapeHtml(labels.name)}</th>
        <th style="width:110px;text-align:center;">${escapeHtml(labels.status)}</th>
        <th>${escapeHtml(labels.remarks)}</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>
  <div class="footer">
    <div class="sig">${escapeHtml(labels.sigInstructor)}</div>
    <div class="sig">${escapeHtml(labels.sigOffice)}</div>
  </div>
</body>
</html>`);

    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
      printWin.print();
    }, 250);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            {t("attendance_title")}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {t("attendance_subtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleExportPdf("all")}
            disabled={records.length === 0}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <FileDown size={16} />
            {t("export_all_pdf")}
          </button>

          <button
            type="button"
            onClick={() => handleExportPdf("absent")}
            disabled={counts.absent === 0}
            className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 transition hover:bg-red-100 disabled:opacity-50"
          >
            <FileDown size={16} />
            {t("export_absent_pdf")} ({counts.absent})
          </button>

          <button
            onClick={handleSave}
            disabled={saving || records.length === 0}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            <Save size={16} />
            {saving ? t("saving") : t("save_attendance")}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-3">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            {t("course_offering")}
          </label>
          <select
            value={selectedOfferingId}
            disabled={loadingOfferings}
            onChange={(e) =>
              setSelectedOfferingId(e.target.value ? Number(e.target.value) : "")
            }
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            {offerings.length === 0 ? (
              <option value="">No course offerings available</option>
            ) : (
              offerings.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.offering_code} — {o.course?.name ?? "Course"} ({o.section_name})
                </option>
              ))
            )}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            {t("date")}
          </label>
          <input
            type="date"
            value={attendanceDate}
            onChange={(e) => setAttendanceDate(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-end gap-2">
          <button
            type="button"
            onClick={() => markAll("present")}
            disabled={records.length === 0}
            className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
          >
            {t("mark_all_present")}
          </button>
          <button
            type="button"
            onClick={loadSessionAttendance}
            disabled={loadingRecords || !selectedOfferingId}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={15} className={loadingRecords ? "animate-spin" : ""} />
            {t("refresh")}
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-emerald-600">
            <span className="text-xs font-medium uppercase">{t("present")}</span>
            <CheckCircle2 size={18} />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{counts.present}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-red-600">
            <span className="text-xs font-medium uppercase">{t("absent")}</span>
            <XCircle size={18} />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{counts.absent}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-amber-600">
            <span className="text-xs font-medium uppercase">{t("late")}</span>
            <Clock size={18} />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{counts.late}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-blue-600">
            <span className="text-xs font-medium uppercase">{t("excused")}</span>
            <FileCheck2 size={18} />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{counts.excused}</p>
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

      {/* Attendance Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loadingRecords ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading enrolled students...
          </div>
        ) : records.length === 0 ? (
          <div className="p-12 text-center">
            <Users size={32} className="mx-auto text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-600">
              No enrolled students found for this course offering.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Enroll students in the Enrollments page first to take attendance.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">{t("student_code")}</th>
                  <th className="px-5 py-3.5">{t("student_name")}</th>
                  <th className="px-5 py-3.5">{t("status")}</th>
                  <th className="px-5 py-3.5">{t("remarks")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((rec) => (
                  <tr key={rec.student_id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-medium text-slate-700">
                      {rec.student_code}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-800">
                      {rec.student_name}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {(["present", "absent", "late", "excused"] as AttendanceStatus[]).map(
                          (st) => {
                            const active = rec.status === st;
                            const styles: Record<AttendanceStatus, string> = {
                              present: active
                                ? "bg-emerald-600 text-white"
                                : "bg-slate-100 text-slate-600 hover:bg-emerald-50",
                              absent: active
                                ? "bg-red-600 text-white"
                                : "bg-slate-100 text-slate-600 hover:bg-red-50",
                              late: active
                                ? "bg-amber-500 text-white"
                                : "bg-slate-100 text-slate-600 hover:bg-amber-50",
                              excused: active
                                ? "bg-blue-600 text-white"
                                : "bg-slate-100 text-slate-600 hover:bg-blue-50",
                            };
                            return (
                              <button
                                key={st}
                                type="button"
                                onClick={() =>
                                  updateRecord(rec.student_id, { status: st })
                                }
                                className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition ${styles[st]}`}
                              >
                                {t(st)}
                              </button>
                            );
                          },
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <input
                        type="text"
                        placeholder={t("remarks_placeholder")}
                        value={rec.remarks}
                        onChange={(e) =>
                          updateRecord(rec.student_id, { remarks: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-blue-500"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}