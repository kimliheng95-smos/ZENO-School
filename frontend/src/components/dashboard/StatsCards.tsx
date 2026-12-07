import { Users, GraduationCap, BookOpen, School } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";

export interface DashboardStats {
  students: number;
  teachers: number;
  courses: number;
  classes: number;
  departments?: number;
  majors?: number;
  enrollments?: number;
  course_offerings?: number;
}

interface StatsCardsProps {
  stats?: DashboardStats | null;
  loading?: boolean;
}

export default function StatsCards({ stats, loading = false }: StatsCardsProps) {
  const { t } = useLanguage();

  const cards = [
    {
      title: t("total_students"),
      value: stats ? stats.students.toLocaleString() : "0",
      subtitle:
        stats?.enrollments !== undefined
          ? `${stats.enrollments.toLocaleString()} ${t("enrollments_sub")}`
          : t("active"),
      icon: Users,
    },
    {
      title: t("total_teachers"),
      value: stats ? stats.teachers.toLocaleString() : "0",
      subtitle:
        stats?.departments !== undefined
          ? `${stats.departments.toLocaleString()} ${t("departments_sub")}`
          : t("nav_teachers"),
      icon: GraduationCap,
    },
    {
      title: t("total_courses"),
      value: stats ? stats.courses.toLocaleString() : "0",
      subtitle:
        stats?.course_offerings !== undefined
          ? `${stats.course_offerings.toLocaleString()} ${t("offerings_sub")}`
          : t("nav_courses"),
      icon: BookOpen,
    },
    {
      title: t("total_classes"),
      value: stats ? stats.classes.toLocaleString() : "0",
      subtitle:
        stats?.majors !== undefined
          ? `${stats.majors.toLocaleString()} ${t("majors_sub")}`
          : t("nav_classes"),
      icon: School,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="rounded-lg border border-slate-200 bg-white p-4"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">{stat.title}</p>
              <Icon size={16} className="text-slate-400" />
            </div>

            {loading ? (
              <div className="mt-2 h-8 w-16 animate-pulse rounded bg-slate-100" />
            ) : (
              <h3 className="mt-1.5 text-2xl font-bold tabular-nums text-[#101C35]">
                {stat.value}
              </h3>
            )}

            <p className="mt-1 text-xs text-slate-400">{stat.subtitle}</p>
          </div>
        );
      })}
    </div>
  );
}
