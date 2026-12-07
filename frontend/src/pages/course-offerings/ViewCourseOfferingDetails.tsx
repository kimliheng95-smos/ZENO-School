import { X, BookOpen, GraduationCap, School, CalendarDays } from "lucide-react";

interface CourseOffering {
  id: number;
  course_id: number;
  class_id: number;
  teacher_id: number;
  semester_id: number;
  offering_code: string;
  section_name: string;
  capacity: number;
  room: string | null;
  status: string;
  course?: {
    course_code: string;
    name: string;
  };
  studentClass?: {
    code: string;
    name: string;
  };
  student_class?: {
    code: string;
    name: string;
  };
  teacher?: {
    teacher_code: string;
    first_name: string;
    last_name: string;
  };
  semester?: {
    name: string;
    semester_number: number | null;
  };
  created_at: string;
  updated_at: string;
}

interface Props {
  offering: CourseOffering;
  onClose: () => void;
}

const DetailItem = ({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) => (
  <div>
    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
      {label}
    </p>
    <p className="mt-1 font-medium text-slate-800">{value || "N/A"}</p>
  </div>
);

export default function ViewCourseOfferingDetails({
  offering,
  onClose,
}: Props) {
  const classInfo = offering.studentClass || offering.student_class;

  const teacherName = offering.teacher
    ? `${offering.teacher.first_name} ${offering.teacher.last_name}`
    : "N/A";

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "scheduled":
        return "bg-blue-100 text-blue-700";
      case "ongoing":
        return "bg-green-100 text-green-700";
      case "completed":
        return "bg-purple-100 text-purple-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  const formatDate = (date: string) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Course Offering Details
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              View complete course offering information.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          <div className="rounded-xl bg-slate-50 p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm text-slate-500">Offering Code</p>
                <h3 className="mt-1 text-2xl font-bold text-slate-800">
                  {offering.offering_code}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Section {offering.section_name}
                </p>
              </div>

              <span
                className={`w-fit rounded-full px-4 py-2 text-sm font-semibold capitalize ${getStatusStyle(
                  offering.status,
                )}`}
              >
                {offering.status}
              </span>
            </div>
          </div>

          <div>
            <h3 className="mb-4 flex items-center gap-2 font-semibold text-slate-800">
              <BookOpen size={19} className="text-blue-600" />
              Course Information
            </h3>

            <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 p-4 sm:grid-cols-2">
              <DetailItem
                label="Course Code"
                value={offering.course?.course_code || "N/A"}
              />
              <DetailItem
                label="Course Name"
                value={offering.course?.name || "N/A"}
              />
            </div>
          </div>

          <div>
            <h3 className="mb-4 flex items-center gap-2 font-semibold text-slate-800">
              <School size={19} className="text-blue-600" />
              Class Information
            </h3>

            <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 p-4 sm:grid-cols-2">
              <DetailItem label="Class Code" value={classInfo?.code || "N/A"} />
              <DetailItem label="Class Name" value={classInfo?.name || "N/A"} />
            </div>
          </div>

          <div>
            <h3 className="mb-4 flex items-center gap-2 font-semibold text-slate-800">
              <GraduationCap size={19} className="text-blue-600" />
              Teacher Information
            </h3>

            <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 p-4 sm:grid-cols-2">
              <DetailItem
                label="Teacher Code"
                value={offering.teacher?.teacher_code || "N/A"}
              />
              <DetailItem label="Teacher Name" value={teacherName} />
            </div>
          </div>

          <div>
            <h3 className="mb-4 flex items-center gap-2 font-semibold text-slate-800">
              <CalendarDays size={19} className="text-blue-600" />
              Semester Information
            </h3>

            <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 p-4 sm:grid-cols-2">
              <DetailItem
                label="Semester Name"
                value={offering.semester?.name || "N/A"}
              />
              <DetailItem
                label="Semester Number"
                value={
                  offering.semester?.semester_number != null
                    ? offering.semester.semester_number
                    : "N/A"
                }
              />
            </div>
          </div>

          <div>
            <h3 className="mb-4 font-semibold text-slate-800">
              Offering Information
            </h3>

            <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 p-4 sm:grid-cols-2">
              <DetailItem label="Section" value={offering.section_name} />
              <DetailItem
                label="Capacity"
                value={`${offering.capacity} Students`}
              />
              <DetailItem label="Room" value={offering.room || "N/A"} />
              <DetailItem label="Offering ID" value={offering.id} />
              <DetailItem
                label="Created At"
                value={formatDate(offering.created_at)}
              />
              <DetailItem
                label="Last Updated"
                value={formatDate(offering.updated_at)}
              />
            </div>
          </div>

          <div className="flex justify-end border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-slate-800 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-900"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
