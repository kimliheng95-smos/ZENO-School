import { useEffect, useState } from "react";
import { useLanguage } from "../../contexts/LanguageContext";
import AddStudentForm from "./AddStudentForm";
import EditStudentForm from "./EditStudentForm";
import ViewStudentDetails from "./ViewStudentDetails";
import DeleteStudentConfirm from "./DeleteStudentConfirm";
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
interface StudentClass {
  id: number;
  name: string;
  code: string;
  year_level: number;
}

interface Student {
  id: number;
  student_code: string;
  first_name: string;
  last_name: string;
  first_name_kh: string | null;
  last_name_kh: string | null;
  gender: string;
  email: string | null;
  phone: string | null;
  status: string;
  student_class: StudentClass | null;
}

interface StudentApiResponse {
  success: boolean;
  message: string;
  data: Student[];
}

const API_URL = `${import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api")}/students`;

export default function Students() {
  const { lang, t } = useLanguage();
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<number | null>(null);
  const [viewingStudentId, setViewingStudentId] = useState<number | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const fetchStudents = async () => {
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

      const result: StudentApiResponse = await response.json();

      if (!result.success) {
        throw new Error(result.message || "Failed to retrieve students.");
      }

      setStudents(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to connect to the server.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(() => fetchStudents());
  }, []);

  const filteredStudents = students.filter((student) => {
    const fullName = `${student.first_name} ${student.last_name}`;
    const khmerName = `${student.first_name_kh ?? ""} ${student.last_name_kh ?? ""}`;
    const keyword = search.toLowerCase();

    return (
      fullName.toLowerCase().includes(keyword) ||
      khmerName.toLowerCase().includes(keyword) ||
      student.student_code.toLowerCase().includes(keyword) ||
      (student.email ?? "").toLowerCase().includes(keyword)
    );
  });

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "active":
        return "bg-emerald-100 text-emerald-700";
      case "inactive":
        return "bg-slate-100 text-slate-600";
      case "graduated":
        return "bg-blue-100 text-blue-700";
      case "suspended":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleSelectAll = () => {
    const visibleIds = filteredStudents.map((s) => s.id);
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

  const getStudentPhotoUrl = (student: Student) => {
    const folder =
      student.gender?.toLowerCase() === "female" ? "women" : "men";
    const idx = ((student.id * 7) % 95) + 1;
    return `https://randomuser.me/api/portraits/${folder}/${idx}.jpg`;
  };

  const handleExportIdCards = (targetStudents: Student[]) => {
    if (targetStudents.length === 0) return;

    const isKm = lang === "km";
    const labels = isKm
      ? {
          title: "កាតសម្គាល់ខ្លួននិស្សិត - ZENO",
          uni: "សាកលវិទ្យាល័យ ZENO",
          sub: "Think Beyond. Create Tomorrow.",
          address: "មហាវិថីសហព័ន្ធរុស្ស៊ី, រាជធានីភ្នំពេញ",
          phoneHeader: "ទូរស័ព្ទ៖ +855 23 880 612",
          photo: "រូបថត 3x4",
          id: "អត្តលេខ",
          className: "ថ្នាក់រៀន",
          gender: "ភេទ",
          phone: "លេខទូរស័ព្ទ",
          email: "អ៊ីមែល",
          addrLabel: "អាសយដ្ឋាន",
          valid: "សុពលភាព៖ ២០២៦-២០២៧",
          signTitle: "សាកលវិទ្យាធិការ",
          signerName: "បណ្ឌិត គីម លីហេង",
        }
      : {
          title: "Student ID Cards - ZENO University",
          uni: "ZENO University",
          sub: "Think Beyond. Create Tomorrow.",
          address: "Russian Federation Blvd, Phnom Penh",
          phoneHeader: "Phone No.: +855 23 880 612",
          photo: "Photo 3x4",
          id: "Student ID",
          className: "Class",
          gender: "Gender",
          phone: "Contact No.",
          email: "Email",
          addrLabel: "Address",
          valid: "Valid: 2026-2027",
          signTitle: "University Rector",
          signerName: "Dr. Kim Liheng",
        };

    const cardsHtml = targetStudents
      .map((s) => {
        const fullName = `${s.first_name} ${s.last_name}`.trim();
        const khName = s.first_name_kh
          ? `${s.first_name_kh} ${s.last_name_kh ?? ""}`.trim()
          : "";
        return `
        <div class="id-card">
          <div class="top-band">
            <div class="top-row">
              <div class="logo-circle">
                <svg width="22" height="22" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="64" height="64" rx="12" fill="#101C35"/>
                  <path d="M18 19H46V24.5L26 40.5H46V46H18V40.5L38 24.5H18V19Z" fill="#FFFFFF"/>
                  <rect x="18" y="49" width="28" height="3" rx="1.5" fill="#16B9E8"/>
                </svg>
              </div>
              <div class="uni-text">
                <div class="uni-name">${escapeHtml(labels.uni)}</div>
                <div class="uni-addr">${escapeHtml(labels.address)}</div>
                <div class="uni-phone">${escapeHtml(labels.phoneHeader)}</div>
              </div>
            </div>
          </div>

          <div class="photo-wrap">
            <div class="photo-box">
              <img src="${escapeHtml(getStudentPhotoUrl(s))}" alt="${escapeHtml(fullName)}" class="photo-img" />
            </div>
          </div>

          <div class="student-title">
            <div class="student-name">${escapeHtml(fullName)}</div>
            ${khName ? `<div class="kh-name">${escapeHtml(khName)}</div>` : ""}
          </div>

          <div class="info-table">
            <div class="info-row">
              <span class="lbl">${escapeHtml(labels.id)}</span>
              <span class="val code">${escapeHtml(s.student_code)}</span>
            </div>
            <div class="info-row">
              <span class="lbl">${escapeHtml(labels.className)}</span>
              <span class="val">${escapeHtml(s.student_class?.name || s.student_class?.code || "—")}</span>
            </div>
            <div class="info-row">
              <span class="lbl">${escapeHtml(labels.gender)}</span>
              <span class="val" style="text-transform:capitalize;">${escapeHtml(s.gender || "—")}</span>
            </div>
            <div class="info-row">
              <span class="lbl">${escapeHtml(labels.phone)}</span>
              <span class="val">${escapeHtml(s.phone || "—")}</span>
            </div>
            <div class="info-row">
              <span class="lbl">${escapeHtml(labels.email)}</span>
              <span class="val">${escapeHtml(s.email || "—")}</span>
            </div>
          </div>

          <div class="card-footer">
            <div class="footer-left">
              <div class="valid-txt">${escapeHtml(labels.valid)}</div>
            </div>
            <div class="sign-box">
              <svg class="sig-svg" viewBox="0 0 120 34" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 24C18 10 26 6 28 15C29 22 22 27 25 23C30 16 38 11 43 17C46 21 41 25 46 21C51 17 58 12 63 18C66 21 71 19 78 16C85 13 94 14 106 12" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <div class="sign-line"></div>
              <div class="sign-name">${escapeHtml(labels.signerName)}</div>
              <div class="sign-lbl">${escapeHtml(labels.signTitle)}</div>
            </div>
          </div>
        </div>`;
      })
      .join("");

    const printWin = window.open("", "_blank", "width=950,height=780");
    if (!printWin) {
      setError("Please allow pop-ups to export Student ID Cards.");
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
      width: 56mm;
      height: 88mm;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      background: #ffffff;
      page-break-inside: avoid;
    }
    .top-band {
      background: #101C35;
      color: #ffffff;
      padding: 8px 10px;
      border-bottom: 2px solid #16B9E8;
    }
    .top-row { display: flex; align-items: center; gap: 8px; }
    .logo-circle {
      width: 26px;
      height: 26px;
      border-radius: 4px;
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .uni-name { font-size: 10.5px; font-weight: 700; line-height: 1.15; }
    .uni-addr { font-family: "Kantumruy Pro", "Inter", sans-serif; font-size: 6.8px; color: #cbd5e1; margin-top: 2px; }
    .uni-phone { font-size: 6.8px; color: #e2e8f0; margin-top: 1px; }
    .photo-wrap {
      display: flex;
      justify-content: center;
      margin-top: 8px;
    }
    .photo-box {
      width: 22mm;
      height: 26mm;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 3px;
      overflow: hidden;
    }
    .photo-img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .student-title { text-align: center; padding: 5px 8px 3px; }
    .student-name { font-size: 11px; font-weight: 700; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .kh-name { font-size: 8.5px; color: #475569; margin-top: 1px; }
    .info-table { padding: 2px 10px; flex: 1; display: flex; flex-direction: column; justify-content: center; }
    .info-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 6px;
      padding: 2.5px 0;
      border-bottom: 1px solid #f1f5f9;
      font-size: 7.6px;
    }
    .lbl { color: #64748B; font-weight: 500; flex-shrink: 0; }
    .val { color: #0f172a; font-weight: 600; text-align: right; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .val.code { color: #101C35; font-weight: 700; }
    .card-footer {
      padding: 5px 10px 6px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      background: #f8fafc;
      border-top: 1px solid #e2e8f0;
    }
    .valid-txt { font-size: 6.8px; color: #475569; }
    .sign-box { text-align: center; width: 25mm; }
    .sig-svg { width: 18mm; height: 5mm; margin: 0 auto -2px; display: block; }
    .sign-line { border-bottom: 1px solid #334155; height: 2px; margin-bottom: 2px; }
    .sign-name { font-size: 6.6px; color: #0f172a; font-weight: 700; line-height: 1.2; }
    .sign-lbl { font-size: 6px; color: #64748B; }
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
          <h1 className="text-2xl font-bold text-slate-800">{t("students_title")}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {t("students_subtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              handleExportIdCards(
                students.filter((s) => selectedIds.includes(s.id)),
              )
            }
            disabled={selectedIds.length === 0}
            className="flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-medium text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-50"
          >
            <IdCard size={17} />
            {lang === "km"
              ? `ទាញយកកាតសិស្ស (${selectedIds.length})`
              : `Export ID Card (${selectedIds.length})`}
          </button>

          <button
            onClick={fetchStudents}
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
            {t("add_student")}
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
            <p className="text-sm text-slate-500">{t("total_students")}</p>
            <h2 className="text-2xl font-bold text-slate-800">
              {loading ? "..." : students.length.toLocaleString()}
            </h2>
          </div>
        </div>
      </div>

      {/* Student Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Search */}
        <div className="border-b border-slate-200 p-5">
          <div className="flex max-w-md items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5">
            <Search size={18} className="text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("search_students")}
              className="w-full text-sm outline-none"
            />
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading students...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="p-10 text-center">
            <p className="mb-4 text-sm text-red-600">{error}</p>

            <button
              onClick={fetchStudents}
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
                        filteredStudents.length > 0 &&
                        filteredStudents.every((s) => selectedIds.includes(s.id))
                      }
                      onChange={toggleSelectAll}
                      className="rounded border-slate-300"
                    />
                  </th>
                  <th className="px-6 py-4">{t("student_code")}</th>
                  <th className="px-6 py-4">{t("name")}</th>
                  <th className="px-6 py-4">{t("email")}</th>
                  <th className="px-6 py-4">{t("class_label")}</th>
                  <th className="px-6 py-4">{t("year_level")}</th>
                  <th className="px-6 py-4">{t("status")}</th>
                  <th className="px-6 py-4 text-center">{t("actions")}</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="transition hover:bg-slate-50">
                    <td className="w-10 px-4 py-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(student.id)}
                        onChange={() => toggleSelect(student.id)}
                        className="rounded border-slate-300"
                      />
                    </td>
                    <td className="px-6 py-4 font-medium text-blue-600">
                      {student.student_code}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={getStudentPhotoUrl(student)}
                          alt={`${student.first_name} ${student.last_name}`}
                          className="h-9 w-9 shrink-0 rounded-full border border-slate-200 object-cover"
                        />
                        <div>
                          <p className="font-medium text-slate-800">
                            {student.first_name} {student.last_name}
                          </p>

                          {student.first_name_kh && (
                            <p className="mt-1 text-xs text-slate-500">
                              {student.first_name_kh} {student.last_name_kh ?? ""}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-slate-500">
                      {student.email || "—"}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {student.student_class?.name || "—"}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {student.student_class
                        ? `Year ${student.student_class.year_level}`
                        : "—"}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusStyle(student.status)}`}
                      >
                        {student.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleExportIdCards([student])}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100"
                          title="Export ID Card"
                        >
                          <IdCard size={14} />
                          {lang === "km" ? "កាត" : "ID Card"}
                        </button>

                        <button
                          onClick={() => setViewingStudentId(student.id)}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                        >
                          <Eye size={14} />
                          View
                        </button>

                        <button
                          onClick={() => setEditingStudentId(student.id)}
                          className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-medium text-blue-600 transition hover:bg-blue-50"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeletingStudent({
                              id: student.id,
                              name: `${student.first_name} ${student.last_name}`,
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

                {filteredStudents.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-12 text-center text-slate-500"
                    >
                      {search
                        ? "No students match your search."
                        : "No students found in the database."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Student Form */}
      {showAddForm && (
        <AddStudentForm
          onClose={() => setShowAddForm(false)}
          onCreated={fetchStudents}
        />
      )}

      {/* Edit Student Form */}
      {editingStudentId !== null && (
        <EditStudentForm
          studentId={editingStudentId}
          onClose={() => setEditingStudentId(null)}
          onUpdated={fetchStudents}
        />
      )}

      {/* View Student Details */}
      {viewingStudentId !== null && (
        <ViewStudentDetails
          studentId={viewingStudentId}
          onClose={() => setViewingStudentId(null)}
        />
      )}
      {deletingStudent !== null && (
        <DeleteStudentConfirm
          studentId={deletingStudent.id}
          studentName={deletingStudent.name}
          onClose={() => setDeletingStudent(null)}
          onDeleted={fetchStudents}
        />
      )}
    </div>
  );
}
