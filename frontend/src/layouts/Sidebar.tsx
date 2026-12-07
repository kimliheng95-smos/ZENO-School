import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  BookOpenCheck,
  School,
  Building2,
  CalendarDays,
  Settings,
  ClipboardList,
  Award,
  X,
  UserCheck,
  CalendarClock,
  FileSpreadsheet,
  CreditCard,
  Megaphone,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext";
import UniversityLogo from "../components/brand/UniversityLogo";

const menuItems = [
  { key: "nav_dashboard", icon: LayoutDashboard, path: "/" },
  { key: "nav_students", icon: Users, path: "/students" },
  { key: "nav_teachers", icon: GraduationCap, path: "/teachers" },
  { key: "nav_courses", icon: BookOpen, path: "/courses" },
  { key: "nav_course_offerings", icon: BookOpenCheck, path: "/course-offerings" },
  { key: "nav_classes", icon: School, path: "/classes" },
  { key: "nav_departments", icon: Building2, path: "/departments" },
  { key: "nav_majors", icon: Award, path: "/majors" },
  { key: "nav_academic_years", icon: CalendarDays, path: "/academic-years" },
  { key: "nav_semesters", icon: CalendarDays, path: "/semesters" },
  { key: "nav_enrollments", icon: ClipboardList, path: "/enrollments" },
  { key: "nav_attendance", icon: UserCheck, path: "/attendance" },
  { key: "nav_schedules", icon: CalendarClock, path: "/schedules" },
  { key: "nav_exams", icon: FileSpreadsheet, path: "/exams" },
  { key: "nav_fees", icon: CreditCard, path: "/fees" },
  { key: "nav_announcements", icon: Megaphone, path: "/announcements" },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export default function Sidebar({
  mobileOpen = false,
  onCloseMobile,
}: SidebarProps) {
  const { t } = useLanguage();

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex h-screen w-60 shrink-0 flex-col border-r border-slate-200 bg-white text-slate-700 transition-transform duration-200 lg:sticky lg:top-0 lg:translate-x-0 ${
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
        <div className="flex items-center gap-2.5">
          <UniversityLogo size={32} variant="symbol" className="shrink-0" />

          <div className="min-w-0">
            <h1 className="truncate text-sm font-extrabold tracking-wider text-[#101C35]">
              {t("app_name")}
            </h1>
            <p className="truncate text-[10px] font-semibold tracking-wider text-slate-500">
              {t("app_subtitle")}
            </p>
          </div>
        </div>

        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-3">
        <p className="mb-1.5 px-2.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
          {t("main_menu")}
        </p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] transition-colors ${
                  isActive
                    ? "bg-[#EAF4FA] font-semibold text-[#101C35]"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={16}
                    className={`shrink-0 ${
                      isActive ? "text-[#16B9E8]" : "text-slate-400"
                    }`}
                  />
                  <span className="truncate">{t(item.key)}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Settings */}
      <div className="border-t border-slate-200 p-3">
        <NavLink
          to="/settings"
          onClick={onCloseMobile}
          className={({ isActive }) =>
            `flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] transition-colors ${
              isActive
                ? "bg-[#EAF4FA] font-semibold text-[#101C35]"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Settings
                size={16}
                className={`shrink-0 ${
                  isActive ? "text-[#16B9E8]" : "text-slate-400"
                }`}
              />
              <span>{t("nav_settings")}</span>
            </>
          )}
        </NavLink>
      </div>
    </aside>
  );
}
