import { useCallback, useEffect, useState } from "react";
import {
  CalendarClock,
  Plus,
  Trash2,
  Edit,
  X,
  RefreshCw,
  AlertCircle,
  Clock,
  MapPin,
  FileDown,
} from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

const DAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

type DayOfWeek = (typeof DAYS)[number];

interface UniversityClass {
  id: number;
  code: string;
  name: string;
}

interface CourseOffering {
  id: number;
  class_id?: number;
  offering_code: string;
  section_name: string;
  room: string | null;
  course?: { name: string; course_code: string };
  teacher?: { first_name: string; last_name: string };
  studentClass?: { id: number; code: string; name: string };
  student_class?: { id: number; code: string; name: string };
}

interface Schedule {
  id: number;
  course_offering_id: number;
  day_of_week: DayOfWeek;
  start_time: string;
  end_time: string;
  room: string | null;
  notes: string | null;
  course_offering?: CourseOffering;
  courseOffering?: CourseOffering;
}

export default function ClassSchedules() {
  const { lang, t } = useLanguage();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [offerings, setOfferings] = useState<CourseOffering[]>([]);
  const [classesList, setClassesList] = useState<UniversityClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dayFilter, setDayFilter] = useState<string>("all");
  const [classFilter, setClassFilter] = useState<string>("all");

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Schedule | null>(null);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");
  const [form, setForm] = useState({
    course_offering_id: "",
    day_of_week: "monday" as DayOfWeek,
    start_time: "08:00",
    end_time: "10:00",
    room: "",
    notes: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [schedRes, offRes, clsRes] = await Promise.all([
        fetch(`${API_URL}/schedules`, { headers: { Accept: "application/json" } }),
        fetch(`${API_URL}/course-offerings`, {
          headers: { Accept: "application/json" },
        }),
        fetch(`${API_URL}/classes`, { headers: { Accept: "application/json" } }),
      ]);

      const schedJson = await schedRes.json();
      const offJson = await offRes.json();
      const clsJson = await clsRes.json();

      if (schedJson?.success) setSchedules(schedJson.data || []);
      if (offJson?.success) setOfferings(offJson.data || []);
      if (clsJson?.success) setClassesList(clsJson.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load class schedules.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadData());
  }, [loadData]);

  const openAdd = () => {
    setEditing(null);
    setModalError("");
    setForm({
      course_offering_id: offerings[0]?.id ? String(offerings[0].id) : "",
      day_of_week: "monday",
      start_time: "08:00",
      end_time: "10:00",
      room: "",
      notes: "",
    });
    setShowModal(true);
  };

  const openEdit = (item: Schedule) => {
    setEditing(item);
    setModalError("");
    setForm({
      course_offering_id: String(item.course_offering_id),
      day_of_week: item.day_of_week,
      start_time: item.start_time.slice(0, 5),
      end_time: item.end_time.slice(0, 5),
      room: item.room ?? "",
      notes: item.notes ?? "",
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setModalError("");
    try {
      const url = editing
        ? `${API_URL}/schedules/${editing.id}`
        : `${API_URL}/schedules`;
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
        }),
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to save schedule.");
      }

      setShowModal(false);
      await loadData();
    } catch (err) {
      setModalError(err instanceof Error ? err.message : "Failed to save schedule.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this schedule slot?")) return;
    try {
      const res = await fetch(`${API_URL}/schedules/${id}`, {
        method: "DELETE",
        headers: { Accept: "application/json" },
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to delete schedule.");
      }
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete schedule.");
    }
  };

  const visibleDays =
    dayFilter === "all" ? DAYS : DAYS.filter((d) => d === dayFilter);

  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const filteredSchedules = schedules.filter((s) => {
    const matchesDay = dayFilter === "all" || s.day_of_week === dayFilter;
    const off = s.courseOffering ?? s.course_offering;
    const cls = off?.studentClass ?? off?.student_class;
    const clsId = cls?.id ?? off?.class_id;
    const matchesClass =
      classFilter === "all" || String(clsId) === classFilter;
    return matchesDay && matchesClass;
  });

  const handleExportPdf = () => {
    const filtered = filteredSchedules;

    if (filtered.length === 0) {
      setError(
        lang === "km"
          ? "មិនមានកាលវិភាគសម្រាប់ទាញយក PDF ទេ។"
          : "No class schedules to export.",
      );
      return;
    }

    setError("");
    const isKm = lang === "km";

    const dayNamesKm: Record<DayOfWeek, string> = {
      monday: "ថ្ងៃចន្ទ",
      tuesday: "ថ្ងៃអង្គារ",
      wednesday: "ថ្ងៃពុធ",
      thursday: "ថ្ងៃព្រហស្បតិ៍",
      friday: "ថ្ងៃសុក្រ",
      saturday: "ថ្ងៃសៅរ៍",
      sunday: "ថ្ងៃអាទិត្យ",
    };

    const labels = isKm
      ? {
          title: "សាកលវិទ្យាល័យ ZENO (ZENO University)",
          subtitle: "តារាងកាលវិភាគសិក្សាប្រចាំសប្តាហ៍",
          day: "ថ្ងៃ",
          time: "ម៉ោងសិក្សា",
          course: "មុខវិជ្ជា",
          code: "កូដវគ្គ",
          instructor: "គ្រូបង្រៀន",
          room: "បន្ទប់",
          no: "ល.រ",
          total: `កាលវិភាគសរុប៖ ${filtered.length}`,
          sigOffice: "ការិយាល័យសិក្សា",
          sigDean: "ព្រឹទ្ធបុរស / នាយក",
        }
      : {
          title: "ZENO University",
          subtitle: "Weekly Class Timetable & Schedules",
          day: "Day",
          time: "Time",
          course: "Course",
          code: "Offering Code",
          instructor: "Instructor",
          room: "Room",
          no: "#",
          total: `Total Classes: ${filtered.length}`,
          sigOffice: "Academic Office",
          sigDean: "Dean / Director",
        };

    const rowsHtml = filtered
      .map((item, idx) => {
        const off = item.courseOffering ?? item.course_offering;
        const dayText = isKm
          ? dayNamesKm[item.day_of_week]
          : item.day_of_week.charAt(0).toUpperCase() + item.day_of_week.slice(1);
        const teacherText = off?.teacher
          ? `${off.teacher.first_name} ${off.teacher.last_name}`
          : "—";

        return `
        <tr>
          <td style="text-align:center;">${idx + 1}</td>
          <td style="font-weight:600;">${escapeHtml(dayText)}</td>
          <td>${escapeHtml(item.start_time.slice(0, 5))} – ${escapeHtml(item.end_time.slice(0, 5))}</td>
          <td>${escapeHtml(off?.course?.name ?? "Course")}</td>
          <td>${escapeHtml(off?.offering_code ?? "—")}</td>
          <td>${escapeHtml(teacherText)}</td>
          <td>${escapeHtml(item.room || off?.room || "—")}</td>
        </tr>`;
      })
      .join("");

    const printWin = window.open("", "_blank", "width=950,height=700");
    if (!printWin) {
      setError("Please allow pop-ups to export the schedule PDF.");
      return;
    }

    printWin.document.write(`<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(labels.subtitle)}</title>
  <style>
    @page { size: A4 landscape; margin: 14mm; }
    body { font-family: "Khmer OS Battambang", "Noto Sans Khmer", Arial, sans-serif; color: #1e293b; margin: 0; }
    .header { text-align: center; border-bottom: 2px solid #1e293b; padding-bottom: 10px; margin-bottom: 14px; }
    .header h1 { margin: 0; font-size: 20px; }
    .header p { margin: 4px 0 0; font-size: 13px; color: #475569; }
    .meta { display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 12px; background: #f8fafc; padding: 8px 12px; border: 1px solid #cbd5e1; border-radius: 6px; }
    table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
    th, td { border: 1px solid #94a3b8; padding: 7px 10px; text-align: left; }
    th { background: #f1f5f9; font-weight: 700; }
    .footer { margin-top: 28px; display: flex; justify-content: space-between; font-size: 13px; }
    .sig { width: 220px; text-align: center; border-top: 1px solid #475569; padding-top: 6px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>${escapeHtml(labels.title)}</h1>
    <p>${escapeHtml(labels.subtitle)}</p>
  </div>
  <div class="meta">
    <span><strong>${escapeHtml(labels.total)}</strong></span>
    <span>${new Date().toLocaleDateString()}</span>
  </div>
  <table>
    <thead>
      <tr>
        <th style="width:40px;text-align:center;">${escapeHtml(labels.no)}</th>
        <th style="width:110px;">${escapeHtml(labels.day)}</th>
        <th style="width:115px;">${escapeHtml(labels.time)}</th>
        <th>${escapeHtml(labels.course)}</th>
        <th style="width:115px;">${escapeHtml(labels.code)}</th>
        <th>${escapeHtml(labels.instructor)}</th>
        <th style="width:100px;">${escapeHtml(labels.room)}</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>
  <div class="footer">
    <div class="sig">${escapeHtml(labels.sigOffice)}</div>
    <div class="sig">${escapeHtml(labels.sigDean)}</div>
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
            {t("schedules_title")}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {t("schedules_subtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={schedules.length === 0}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <FileDown size={16} />
            {lang === "km" ? "ទាញយក PDF" : "Export PDF"}
          </button>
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
            {t("add_schedule")}
          </button>
        </div>
      </div>

      {/* Filters: Day & Class */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setDayFilter("all")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
              dayFilter === "all"
                ? "bg-blue-600 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {t("all_days")}
          </button>
          {DAYS.map((day) => (
            <button
              key={day}
              onClick={() => setDayFilter(day)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                dayFilter === day
                  ? "bg-blue-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {day}
            </button>
          ))}
        </div>

        <select
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-blue-500"
        >
          <option value="all">
            {lang === "km" ? "គ្រប់ថ្នាក់ទាំងអស់" : "All Classes"}
          </option>
          {classesList.map((c) => (
            <option key={c.id} value={String(c.id)}>
              {c.code} — {c.name}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading timetable...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visibleDays.map((day) => {
            const dayItems = filteredSchedules.filter((s) => s.day_of_week === day);
            return (
              <div
                key={day}
                className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
                  <h2 className="flex items-center gap-2 text-sm font-bold capitalize text-slate-800">
                    <CalendarClock size={17} className="text-blue-600" />
                    {day}
                  </h2>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                    {dayItems.length} class{dayItems.length === 1 ? "" : "es"}
                  </span>
                </div>

                <div className="flex-1 space-y-3 p-4">
                  {dayItems.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-400">
                      No classes scheduled
                    </p>
                  ) : (
                    dayItems.map((item) => {
                      const offering = item.courseOffering ?? item.course_offering;
                      const clsInfo =
                        offering?.studentClass ?? offering?.student_class;
                      return (
                        <div
                          key={item.id}
                          className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p className="text-sm font-semibold text-slate-800">
                                  {offering?.course?.name ?? "Course"}
                                </p>
                                {clsInfo && (
                                  <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">
                                    {clsInfo.code}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500">
                                {offering?.offering_code} •{" "}
                                {offering?.teacher
                                  ? `${offering.teacher.first_name} ${offering.teacher.last_name}`
                                  : "Instructor TBA"}
                              </p>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => openEdit(item)}
                                className="rounded p-1 text-slate-400 hover:bg-white hover:text-blue-600"
                              >
                                <Edit size={14} />
                              </button>
                              <button
                                onClick={() => handleDelete(item.id)}
                                className="rounded p-1 text-slate-400 hover:bg-white hover:text-red-600"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>

                          <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                            <span className="flex items-center gap-1">
                              <Clock size={13} className="text-blue-500" />
                              {item.start_time.slice(0, 5)} –{" "}
                              {item.end_time.slice(0, 5)}
                            </span>
                            {(item.room || offering?.room) && (
                              <span className="flex items-center gap-1">
                                <MapPin size={13} className="text-emerald-500" />
                                {item.room || offering?.room}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-bold text-slate-800">
                {editing ? "Edit Schedule" : "Add Class Schedule"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 p-6">
              {modalError && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}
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

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Day of Week *
                </label>
                <select
                  required
                  value={form.day_of_week}
                  onChange={(e) =>
                    setForm({ ...form, day_of_week: e.target.value as DayOfWeek })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm capitalize outline-none focus:border-blue-500"
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Start Time *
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
                    End Time *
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

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Room
                </label>
                <input
                  type="text"
                  placeholder="e.g. Room 302"
                  value={form.room}
                  onChange={(e) => setForm({ ...form, room: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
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
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
