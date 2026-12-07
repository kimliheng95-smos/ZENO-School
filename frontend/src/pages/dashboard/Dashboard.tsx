import { useCallback, useEffect, useState } from "react";
import {
  Users,
  GraduationCap,
  BookOpen,
  School,
  CalendarDays,
  Clock,
  ClipboardList,
  RefreshCw,
  AlertCircle,
  Megaphone,
  FileSpreadsheet,
  DollarSign,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import StatsCards, {
  type DashboardStats,
} from "../../components/dashboard/StatsCards";
import { useLanguage } from "../../contexts/LanguageContext";

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api");

interface RecentActivity {
  id: string;
  type: "student" | "teacher" | "course" | "enrollment";
  title: string;
  subtitle?: string;
  created_at?: string;
}

interface AcademicInfo {
  academic_year: string;
  semester: string;
  campus: string;
}

interface MajorChartItem {
  name: string;
  students: number;
  classes: number;
}

interface AttendanceSummary {
  present: number;
  absent: number;
  late: number;
  excused: number;
}

interface FeeSummary {
  total_billed: number;
  total_collected: number;
  pending_count: number;
}

interface UpcomingExam {
  id: number;
  name: string;
  exam_date: string;
  exam_type: string;
  course_offering?: { course?: { name: string } };
  courseOffering?: { course?: { name: string } };
}

interface DashboardAnnouncement {
  id: number;
  title: string;
  type: string;
  is_pinned: boolean;
}

interface DashboardResponse {
  success: boolean;
  message?: string;
  data: {
    stats: DashboardStats;
    academic_info: AcademicInfo;
    enrollment_by_major?: MajorChartItem[];
    attendance_summary?: AttendanceSummary;
    fee_summary?: FeeSummary;
    upcoming_exams?: UpcomingExam[];
    announcements?: DashboardAnnouncement[];
    recent_activities: RecentActivity[];
  };
}

function formatRelativeTime(isoDate?: string) {
  if (!isoDate) return "Recently";
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

export default function Dashboard() {
  const { t } = useLanguage();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [academicInfo, setAcademicInfo] = useState<AcademicInfo>({
    academic_year: "2026 - 2027",
    semester: "Semester 1",
    campus: "Main Campus",
  });
  const [majorChart, setMajorChart] = useState<MajorChartItem[]>([]);
  const [attendanceSummary, setAttendanceSummary] =
    useState<AttendanceSummary>({
      present: 0,
      absent: 0,
      late: 0,
      excused: 0,
    });
  const [feeSummary, setFeeSummary] = useState<FeeSummary>({
    total_billed: 0,
    total_collected: 0,
    pending_count: 0,
  });
  const [upcomingExams, setUpcomingExams] = useState<UpcomingExam[]>([]);
  const [announcements, setAnnouncements] = useState<DashboardAnnouncement[]>(
    [],
  );
  const [activities, setActivities] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const applyDashboardData = (data: DashboardResponse["data"]) => {
    setStats(data.stats);
    setAcademicInfo(data.academic_info);
    setMajorChart(data.enrollment_by_major || []);
    if (data.attendance_summary) setAttendanceSummary(data.attendance_summary);
    if (data.fee_summary) setFeeSummary(data.fee_summary);
    setUpcomingExams(data.upcoming_exams || []);
    setAnnouncements(data.announcements || []);
    setActivities(data.recent_activities || []);
  };

  const loadDashboard = useCallback(async (showSpinner = true) => {
    if (showSpinner) {
      setLoading(true);
    }
    setError("");

    try {
      const response = await fetch(`${API_URL}/dashboard`, {
        headers: { Accept: "application/json" },
      });

      const result: DashboardResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load dashboard data.");
      }

      applyDashboardData(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to connect to the server.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/dashboard`, {
      headers: { Accept: "application/json" },
    })
      .then((res) => res.json())
      .then((result: DashboardResponse) => {
        if (!active) return;
        if (result.success) {
          applyDashboardData(result.data);
        } else {
          setError(result.message || "Failed to load dashboard data.");
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Unable to connect to the server.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const renderActivityIcon = (type: RecentActivity["type"]) => {
    switch (type) {
      case "student":
        return <Users size={15} className="shrink-0 text-slate-400" />;
      case "teacher":
        return <GraduationCap size={15} className="shrink-0 text-slate-400" />;
      case "course":
        return <BookOpen size={15} className="shrink-0 text-slate-400" />;
      case "enrollment":
        return <ClipboardList size={15} className="shrink-0 text-slate-400" />;
    }
  };

  const totalAttendance =
    attendanceSummary.present +
    attendanceSummary.absent +
    attendanceSummary.late +
    attendanceSummary.excused;
  const attendanceRate =
    totalAttendance > 0
      ? Math.round(
          ((attendanceSummary.present + attendanceSummary.late) /
            totalAttendance) *
            100,
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#101C35]">
            {t("dashboard_overview")}
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            {t("dashboard_subtitle")}
          </p>
        </div>

        <button
          onClick={() => loadDashboard(true)}
          disabled={loading}
          className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          {t("refresh")}
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Statistics */}
      <StatsCards stats={stats} loading={loading} />

      {/* Analytics Row */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* Students by Major Chart */}
        <div className="rounded-lg border border-slate-200 bg-white p-5 xl:col-span-2">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-800">
              {t("students_by_major")}
            </h2>
            <p className="text-xs text-slate-400">
              {t("students_by_major_sub")}
            </p>
          </div>

          <div className="h-60 w-full">
            {majorChart.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                {t("no_data")}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={majorChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar
                    dataKey="students"
                    name={t("nav_students")}
                    fill="#101C35"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="classes"
                    name={t("nav_classes")}
                    fill="#16B9E8"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Attendance & Finance Summary */}
        <div className="space-y-4">
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-slate-800">
              {t("attendance_rate")}
            </h2>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl font-bold tabular-nums text-[#101C35]">
                {attendanceRate}%
              </span>
              <span className="text-xs text-slate-400">
                {totalAttendance} records
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
              <div>
                {t("present")}:{" "}
                <strong className="text-slate-800">
                  {attendanceSummary.present}
                </strong>
              </div>
              <div>
                {t("absent")}:{" "}
                <strong className="text-slate-800">
                  {attendanceSummary.absent}
                </strong>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-800">
                {t("tuition_collection")}
              </h2>
              <DollarSign size={16} className="text-slate-400" />
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums text-[#101C35]">
              ${feeSummary.total_collected.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              of ${feeSummary.total_billed.toLocaleString()} •{" "}
              {feeSummary.pending_count} pending
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Sections */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* Recent Activities */}
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-800">
            {t("recent_activities")}
          </h2>

          <div className="mt-4 divide-y divide-slate-100">
            {loading ? (
              <p className="py-3 text-xs text-slate-400">{t("loading")}</p>
            ) : activities.length === 0 ? (
              <p className="py-3 text-xs text-slate-400">{t("no_data")}</p>
            ) : (
              activities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  {renderActivityIcon(activity.type)}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-slate-700">
                      {activity.title}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {activity.subtitle ? `${activity.subtitle} · ` : ""}
                      {formatRelativeTime(activity.created_at)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upcoming Exams & Announcements */}
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-800">
            {t("upcoming_exams_notices")}
          </h2>

          <div className="mt-4 divide-y divide-slate-100">
            {upcomingExams.map((exam) => {
              const off = exam.courseOffering ?? exam.course_offering;
              return (
                <div
                  key={exam.id}
                  className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  <FileSpreadsheet
                    size={15}
                    className="shrink-0 text-slate-400"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-slate-700">
                      {exam.name}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {off?.course?.name ?? "Course"} ·{" "}
                      {exam.exam_date.slice(0, 10)}
                    </p>
                  </div>
                </div>
              );
            })}

            {announcements.map((ann) => (
              <div
                key={ann.id}
                className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <Megaphone size={15} className="shrink-0 text-[#16B9E8]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-slate-700">
                    {ann.title}
                  </p>
                  <p className="text-[11px] capitalize text-slate-400">
                    {ann.type}
                  </p>
                </div>
              </div>
            ))}

            {upcomingExams.length === 0 && announcements.length === 0 && (
              <p className="py-3 text-xs text-slate-400">{t("no_data")}</p>
            )}
          </div>
        </div>

        {/* Academic Information */}
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-800">
            {t("academic_info")}
          </h2>

          <div className="mt-4 divide-y divide-slate-100">
            <div className="flex items-center gap-3 py-2.5 first:pt-0">
              <CalendarDays size={15} className="shrink-0 text-slate-400" />
              <div>
                <p className="text-[11px] text-slate-400">
                  {t("academic_year")}
                </p>
                <p className="text-xs font-semibold text-slate-700">
                  {academicInfo.academic_year}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 py-2.5">
              <Clock size={15} className="shrink-0 text-slate-400" />
              <div>
                <p className="text-[11px] text-slate-400">
                  {t("current_semester")}
                </p>
                <p className="text-xs font-semibold text-slate-700">
                  {academicInfo.semester}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 py-2.5 last:pb-0">
              <School size={15} className="shrink-0 text-slate-400" />
              <div>
                <p className="text-[11px] text-slate-400">
                  {t("institution")}
                </p>
                <p className="text-xs font-semibold text-slate-700">
                  {academicInfo.campus}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
