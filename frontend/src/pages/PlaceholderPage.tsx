
import { Construction } from "lucide-react";

interface PlaceholderPageProps {
  title: string;
  description: string;
}

export default function PlaceholderPage({
  title,
  description,
}: PlaceholderPageProps) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <div className="rounded-2xl bg-blue-100 p-5 text-blue-600">
        <Construction size={36} />
      </div>

      <h1 className="mt-6 text-2xl font-bold text-slate-800">
        {title}
      </h1>

      <p className="mt-2 max-w-md text-sm text-slate-500">
        {description}
      </p>

      <span className="mt-5 rounded-full bg-amber-100 px-4 py-2 text-xs font-medium text-amber-700">
        Coming Soon
      </span>
    </div>
  );
}
