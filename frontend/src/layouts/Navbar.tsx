import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Search, Bell, ChevronDown, Menu, Settings } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";

const ROUTE_KEYS: Record<string, string> = {
  "/": "nav_dashboard",
  "/students": "nav_students",
  "/teachers": "nav_teachers",
  "/courses": "nav_courses",
  "/course-offerings": "nav_course_offerings",
  "/classes": "nav_classes",
  "/departments": "nav_departments",
  "/majors": "nav_majors",
  "/academic-years": "nav_academic_years",
  "/semesters": "nav_semesters",
  "/enrollments": "nav_enrollments",
  "/attendance": "nav_attendance",
  "/schedules": "nav_schedules",
  "/exams": "nav_exams",
  "/fees": "nav_fees",
  "/announcements": "nav_announcements",
  "/settings": "nav_settings",
};

interface NavbarProps {
  onToggleSidebar?: () => void;
}

export default function Navbar({ onToggleSidebar }: NavbarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { lang, setLang, t } = useLanguage();

  const [query, setQuery] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const titleKey = ROUTE_KEYS[location.pathname];
  const pageTitle = titleKey ? t(titleKey) : "ZENO University";

  const quickLinks = Object.entries(ROUTE_KEYS).map(([path, key]) => ({
    path,
    title: t(key),
  }));

  const filteredLinks = query.trim()
    ? quickLinks.filter((item) =>
        item.title.toLowerCase().includes(query.toLowerCase()),
      )
    : [];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleNavigate = (path: string) => {
    navigate(path);
    setQuery("");
    setShowSearchResults(false);
  };

  return (
    <header className="relative flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
          aria-label="Toggle navigation menu"
        >
          <Menu size={20} />
        </button>

        <h2 className="text-base font-semibold text-slate-800">{pageTitle}</h2>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden md:block">
          <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5">
            <Search size={15} className="text-slate-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onFocus={() => setShowSearchResults(true)}
              onBlur={() => setTimeout(() => setShowSearchResults(false), 150)}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSearchResults(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && filteredLinks.length > 0) {
                  handleNavigate(filteredLinks[0].path);
                }
              }}
              placeholder={t("jump_to_page")}
              className="w-40 bg-transparent text-xs outline-none placeholder:text-slate-400"
            />
          </div>

          {showSearchResults && filteredLinks.length > 0 && (
            <div className="absolute right-0 top-10 z-50 w-56 rounded-lg border border-slate-200 bg-white py-1 shadow-md">
              {filteredLinks.map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onMouseDown={() => handleNavigate(item.path)}
                  className="flex w-full items-center justify-between px-3 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-50"
                >
                  <span>{item.title}</span>
                  <span className="text-[11px] text-slate-400">{item.path}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Language Switcher */}
        <div className="flex items-center rounded-md border border-slate-200 bg-slate-50 p-0.5">
          <button
            type="button"
            onClick={() => setLang("en")}
            className={`rounded px-2 py-1 text-xs font-medium transition ${
              lang === "en"
                ? "bg-[#101C35] text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLang("km")}
            className={`rounded px-2 py-1 text-xs font-medium transition ${
              lang === "km"
                ? "bg-[#101C35] text-white"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            ខ្មែរ
          </button>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowNotifications((prev) => !prev);
              setShowProfileMenu(false);
            }}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
            aria-label={t("notifications")}
          >
            <Bell size={18} />
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-10 z-50 w-72 rounded-lg border border-slate-200 bg-white p-3.5 shadow-md">
              <p className="text-xs font-semibold text-slate-800">
                {t("notifications")}
              </p>
              <p className="mt-1.5 text-xs text-slate-500">
                {t("notifications_empty")}
              </p>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowProfileMenu((prev) => !prev);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 rounded-md px-2 py-1 hover:bg-slate-50"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#101C35] text-xs font-semibold text-white">
              A
            </div>
            <span className="hidden text-xs font-medium text-slate-700 sm:inline">
              Admin
            </span>
            <ChevronDown size={14} className="text-slate-400" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 top-10 z-50 w-44 rounded-lg border border-slate-200 bg-white py-1 shadow-md">
              <button
                type="button"
                onClick={() => {
                  setShowProfileMenu(false);
                  navigate("/settings");
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-slate-700 hover:bg-slate-50"
              >
                <Settings size={14} />
                {t("nav_settings")}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
