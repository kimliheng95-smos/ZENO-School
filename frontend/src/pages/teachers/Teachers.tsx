import { useEffect, useState } from "react";
import { useLanguage } from "../../contexts/LanguageContext";
import AddTeacherForm from "./AddTeacherForm";
import EditTeacherForm from "./EditTeacherForm";
import ViewTeacherDetails from "./ViewTeacherDetails";
import DeleteTeacherConfirm from "./DeleteTeacherConfirm";
import {
  Search,
  Users,
  RefreshCw,
  Plus,
  Pencil,
  Eye,
  Trash2,
  IdCard,
} from "lucide-react";

interface Department {
  id: number;
  name: string;
  code: string;
}

interface Teacher {
  id: number;
  teacher_code: string;
  first_name: string;
  last_name: string;
  first_name_kh: string | null;
  last_name_kh: string | null;
  gender: string;
  email: string | null;
  phone: string | null;
  department: Department | null;
  employment_status: string;
}

interface TeacherApiResponse {
  success: boolean;
  message: string;
  data: Teacher[];
}

const API_URL = `${import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api")}/teachers`;

export default function Teachers() {
  const { lang, t } = useLanguage();
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTeacherId, setEditingTeacherId] = useState<number | null>(null);
  const [viewingTeacherId, setViewingTeacherId] = useState<number | null>(null);
  const [deletingTeacher, setDeletingTeacher] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: {
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const result: TeacherApiResponse = await response.json();

      if (!result.success) {
        throw new Error(result.message || "Failed to retrieve teachers.");
      }

      setTeachers(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to connect to the server.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(() => fetchTeachers());
  }, []);

  const filteredTeachers = teachers.filter((teacher) => {
    const fullName = `${teacher.first_name} ${teacher.last_name}`;
    const khmerName = `${teacher.first_name_kh ?? ""} ${teacher.last_name_kh ?? ""}`;
    const keyword = search.toLowerCase();

    return (
      fullName.toLowerCase().includes(keyword) ||
      khmerName.toLowerCase().includes(keyword) ||
      teacher.teacher_code.toLowerCase().includes(keyword) ||
      (teacher.email ?? "").toLowerCase().includes(keyword)
    );
  });

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "active":
        return "bg-emerald-100 text-emerald-700";
      case "inactive":
        return "bg-slate-100 text-slate-600";
      case "resigned":
        return "bg-amber-100 text-amber-700";
      case "terminated":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const getTeacherPhotoUrl = (teacher: Teacher) => {
    const folder =
      teacher.gender?.toLowerCase() === "female" ? "women" : "men";
    const idx = ((teacher.id * 13 + 30) % 95) + 1;
    return `https://randomuser.me/api/portraits/${folder}/${idx}.jpg`;
  };

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleSelectAll = () => {
    const visibleIds = filteredTeachers.map((item) => item.id);
    const allSelected =
      visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const handleExportIdCards = (targetTeachers: Teacher[]) => {
    if (targetTeachers.length === 0) return;

    const isKm = lang === "km";
    const labels = isKm
      ? {
          title: "កាតសម្គាល់ខ្លួនគ្រូបង្រៀន - ZENO",
          uni: "សាកលវិទ្យាល័យ ZENO",
          sub: "Think Beyond. Create Tomorrow.",
          address: "មហាវិថីសហព័ន្ធរុស្ស៊ី, រាជធានីភ្នំពេញ",
          phoneHeader: "ទូរស័ព្ទ៖ +855 23 880 612",
          roleBadge: "FACULTY / គ្រូបង្រៀន",
          id: "អត្តលេខ",
          dept: "ដេប៉ាតឺម៉ង់",
          gender: "ភេទ",
          phone: "លេខទូរស័ព្ទ",
          email: "អ៊ីមែល",
          valid: "សុពលភាព៖ ២០២៦-២០២៧",
          signTitle: "សាកលវិទ្យាធិការ",
          signerName: "បណ្ឌិត គីម លីហេង",
        }
      : {
          title: "Faculty ID Cards - ZENO University",
          uni: "ZENO University",
          sub: "Think Beyond. Create Tomorrow.",
          address: "Russian Federation Blvd, Phnom Penh",
          phoneHeader: "Phone No.: +855 23 880 612",
          roleBadge: "FACULTY ID",
          id: "Teacher ID",
          dept: "Department",
          gender: "Gender",
          phone: "Contact No.",
          email: "Email",
          valid: "Valid: 2026-2027",
          signTitle: "University Rector",
          signerName: "Dr. Kim Liheng",
        };

    const cardsHtml = targetTeachers
      .map((item) => {
        const fullName = `${item.first_name} ${item.last_name}`.trim();
        const khName = item.first_name_kh
          ? `${item.first_name_kh} ${item.last_name_kh ?? ""}`.trim()
          : "";
        return `
        <div class="id-card">
          <div class="card-header">
            <div class="header-left">
              <div class="logo-circle">
                <svg width="20" height="20" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="64" height="64" rx="12" fill="#101C35"/>
                  <path d="M18 19H46V24.5L26 40.5H46V46H18V40.5L38 24.5H18V19Z" fill="#FFFFFF"/>
                  <rect x="18" y="49" width="28" height="3" rx="1.5" fill="#16B9E8"/>
                </svg>
              </div>
              <div>
                <div class="uni-name">${escapeHtml(labels.uni)}</div>
                <div class="uni-addr">${escapeHtml(labels.address)} · ${escapeHtml(labels.phoneHeader)}</div>
              </div>
            </div>
            <div class="role-badge">${escapeHtml(labels.roleBadge)}</div>
          </div>

          <div class="card-body">
            <div class="left-col">
              <div class="photo-box">
                <img src="${escapeHtml(getTeacherPhotoUrl(item))}" alt="${escapeHtml(fullName)}" class="photo-img" />
              </div>
              <div class="code-text">${escapeHtml(item.teacher_code)}</div>
            </div>

            <div class="right-col">
              <div class="person-name">${escapeHtml(fullName)}</div>
              ${khName ? `<div class="kh-name">${escapeHtml(khName)}</div>` : ""}

              <div class="info-table">
                <div class="info-row">
                  <span class="lbl">${escapeHtml(labels.dept)}</span>
                  <span class="val">${escapeHtml(item.department?.name || "—")}</span>
                </div>
                <div class="info-row">
                  <span class="lbl">${escapeHtml(labels.gender)}</span>
                  <span class="val" style="text-transform:capitalize;">${escapeHtml(item.gender || "—")}</span>
                </div>
                <div class="info-row">
                  <span class="lbl">${escapeHtml(labels.phone)}</span>
                  <span class="val">${escapeHtml(item.phone || "—")}</span>
                </div>
                <div class="info-row">
                  <span class="lbl">${escapeHtml(labels.email)}</span>
                  <span class="val">${escapeHtml(item.email || "—")}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="card-footer">
            <div class="footer-left">
              <span>${escapeHtml(labels.valid)}</span>
            </div>
            <div class="sign-box">
              <svg class="sig-svg" viewBox="0 0 120 34" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 24C18 10 26 6 28 15C29 22 22 27 25 23C30 16 38 11 43 17C46 21 41 25 46 21C51 17 58 12 63 18C66 21 71 19 78 16C85 13 94 14 106 12" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <div class="sign-line"></div>
              <div class="sign-name">${escapeHtml(labels.signerName)} · ${escapeHtml(labels.signTitle)}</div>
            </div>
          </div>
        </div>`;
      })
      .join("");

    const printWin = window.open("", "_blank", "width=950,height=780");
    if (!printWin) {
      setError("Please allow pop-ups to export Teacher ID Cards.");
      return;
    }

    printWin.document.write(`<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(labels.title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Kantumruy+Pro:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4; margin: 12mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { font-family: "Kantumruy Pro", "Inter", Arial, sans-serif; color: #101C35; margin: 0; background: #fff; }
    .grid { display: flex; flex-wrap: wrap; gap: 7mm; justify-content: flex-start; }
    .id-card {
      width: 85.6mm;
      height: 54mm;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: #ffffff;
      page-break-inside: avoid;
    }
    .card-header {
      background: #101C35;
      color: #ffffff;
      border-bottom: 2px solid #16B9E8;
      padding: 5px 9px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .header-left { display: flex; align-items: center; gap: 7px; min-width: 0; }
    .logo-circle {
      width: 24px;
      height: 24px;
      border-radius: 4px;
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .uni-name { font-size: 9.8px; font-weight: 700; line-height: 1.15; }
    .uni-addr { font-family: "Kantumruy Pro", "Inter", sans-serif; font-size: 6.4px; color: #cbd5e1; margin-top: 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .role-badge {
      border: 1px solid rgba(255,255,255,0.35);
      color: #ffffff;
      font-size: 6.4px;
      font-weight: 600;
      padding: 1.5px 6px;
      border-radius: 3px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .card-body {
      display: flex;
      gap: 9px;
      padding: 6px 9px;
      flex: 1;
      align-items: center;
    }
    .left-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 3px;
      flex-shrink: 0;
    }
    .photo-box {
      width: 21mm;
      height: 25mm;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 3px;
      overflow: hidden;
    }
    .photo-img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .code-text {
      color: #101C35;
      font-size: 7.4px;
      font-weight: 700;
    }
    .right-col { flex: 1; min-width: 0; }
    .person-name { font-size: 10.5px; font-weight: 700; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .kh-name { font-size: 8px; color: #475569; margin-bottom: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .info-table { margin-top: 2px; }
    .info-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 6px;
      padding: 1.8px 0;
      border-bottom: 1px solid #f1f5f9;
      font-size: 7.2px;
    }
    .lbl { color: #64748B; font-weight: 500; flex-shrink: 0; }
    .val { color: #0f172a; font-weight: 600; text-align: right; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .card-footer {
      padding: 3px 9px 4px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      background: #f8fafc;
      border-top: 1px solid #e2e8f0;
    }
    .footer-left { font-size: 6.6px; color: #475569; }
    .sign-box { text-align: center; }
    .sig-svg { width: 17mm; height: 4.5mm; margin: 0 auto -2px; display: block; }
    .sign-line { border-bottom: 1px solid #334155; height: 1px; margin-bottom: 1.5px; }
    .sign-name { font-size: 6px; color: #0f172a; font-weight: 600; }
    .sign-lbl { font-size: 6.2px; color: #64748B; font-weight: 600; }
  </style>
</head>
<body>
  <div class="grid">
    ${cardsHtml}
  </div>
</body>
</html>`);

    printWin.document.close();
    printWin.focus();
    const imgs = Array.from(printWin.document.images);
    Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise<void>((resolve) => {
              img.onload = () => resolve();
              img.onerror = () => resolve();
            }),
      ),
    ).then(() => {
      setTimeout(() => {
        printWin.print();
      }, 200);
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t("teachers_title")}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {t("teachers_subtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              handleExportIdCards(
                teachers.filter((item) => selectedIds.includes(item.id)),
              )
            }
            disabled={selectedIds.length === 0}
            className="flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-medium text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-50"
          >
            <IdCard size={17} />
            {lang === "km"
              ? `ទាញយកកាតគ្រូ (${selectedIds.length})`
              : `Export ID Card (${selectedIds.length})`}
          </button>

          <button
            onClick={fetchTeachers}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            {t("refresh")}
          </button>

          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <Plus size={18} />
            {t("add_teacher")}
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
            <Users size={25} />
          </div>

          <div>
            <p className="text-sm text-slate-500">{t("total_teachers")}</p>
            <h2 className="text-2xl font-bold text-slate-800">
              {loading ? "..." : teachers.length.toLocaleString()}
            </h2>
          </div>
        </div>
      </div>

      {/* Teacher Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Search */}
        <div className="border-b border-slate-200 p-5">
          <div className="flex max-w-md items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5">
            <Search size={18} className="text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("search_teachers")}
              className="w-full text-sm outline-none"
            />
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading teachers...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="p-10 text-center">
            <p className="mb-4 text-sm text-red-600">{error}</p>

            <button
              onClick={fetchTeachers}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Table */}
        {!loading && !error && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="w-10 px-4 py-4">
                    <input
                      type="checkbox"
                      checked={
                        filteredTeachers.length > 0 &&
                        filteredTeachers.every((item) =>
                          selectedIds.includes(item.id),
                        )
                      }
                      onChange={toggleSelectAll}
                      className="rounded border-slate-300"
                    />
                  </th>
                  <th className="px-6 py-4">{t("code")}</th>
                  <th className="px-6 py-4">{t("name")}</th>
                  <th className="px-6 py-4">{t("email")}</th>
                  <th className="px-6 py-4">{t("department")}</th>
                  <th className="px-6 py-4">{t("gender")}</th>
                  <th className="px-6 py-4">{t("status")}</th>
                  <th className="px-6 py-4 text-center">{t("actions")}</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredTeachers.map((teacher) => (
                  <tr key={teacher.id} className="transition hover:bg-slate-50">
                    <td className="w-10 px-4 py-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(teacher.id)}
                        onChange={() => toggleSelect(teacher.id)}
                        className="rounded border-slate-300"
                      />
                    </td>
                    <td className="px-6 py-4 font-medium text-blue-600">
                      {teacher.teacher_code}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={getTeacherPhotoUrl(teacher)}
                          alt={`${teacher.first_name} ${teacher.last_name}`}
                          className="h-9 w-9 shrink-0 rounded-full border border-slate-200 object-cover"
                        />
                        <div>
                          <p className="font-medium text-slate-800">
                            {teacher.first_name} {teacher.last_name}
                          </p>

                          {(teacher.first_name_kh || teacher.last_name_kh) && (
                            <p className="mt-1 text-xs text-slate-500">
                              {teacher.first_name_kh ?? ""}{" "}
                              {teacher.last_name_kh ?? ""}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-slate-500">
                      {teacher.email || "—"}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {teacher.department?.name || "—"}
                    </td>

                    <td className="px-6 py-4 capitalize text-slate-600">
                      {teacher.gender}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusStyle(teacher.employment_status)}`}
                      >
                        {teacher.employment_status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleExportIdCards([teacher])}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100"
                          title="Export Teacher ID Card"
                        >
                          <IdCard size={14} />
                          {lang === "km" ? "កាត" : "ID Card"}
                        </button>

                        <button
                          type="button"
                          onClick={() => setViewingTeacherId(teacher.id)}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                        >
                          <Eye size={14} />
                          View
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditingTeacherId(teacher.id)}
                          className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-medium text-blue-600 transition hover:bg-blue-50"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setDeletingTeacher({
                              id: teacher.id,
                              name: `${teacher.first_name} ${teacher.last_name}`,
                            })
                          }
                          className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredTeachers.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-12 text-center text-slate-500"
                    >
                      {search
                        ? "No teachers match your search."
                        : "No teachers found in the database."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Teacher Form */}
      {showAddForm && (
        <AddTeacherForm
          onClose={() => setShowAddForm(false)}
          onCreated={fetchTeachers}
        />
      )}

      {/* Edit Teacher Form */}
      {editingTeacherId !== null && (
        <EditTeacherForm
          teacherId={editingTeacherId}
          onClose={() => setEditingTeacherId(null)}
          onUpdated={fetchTeachers}
        />
      )}

      {/* View Teacher Details */}
      {viewingTeacherId !== null && (
        <ViewTeacherDetails
          teacherId={viewingTeacherId}
          onClose={() => setViewingTeacherId(null)}
        />
      )}

      {/* Delete Teacher Confirmation */}
      {deletingTeacher !== null && (
        <DeleteTeacherConfirm
          teacherId={deletingTeacher.id}
          teacherName={deletingTeacher.name}
          onClose={() => setDeletingTeacher(null)}
          onDeleted={fetchTeachers}
        />
      )}
    </div>
  );
}
