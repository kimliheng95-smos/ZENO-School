export type LogoVariant = "symbol" | "horizontal" | "stacked" | "dark";

interface UniversityLogoProps {
  size?: number;
  variant?: LogoVariant;
  className?: string;
}

// eslint-disable-next-line react-refresh/only-export-components
export const BRAND_GUIDELINE = {
  nameEn: "ZENO University",
  shortNameEn: "ZU",
  nameKm: "សាកលវិទ្យាល័យ ZENO",
  taglineEn: "Think Beyond. Create Tomorrow.",
  taglineKm: "គិតឲ្យវែងឆ្ងាយ • បង្កើតថ្ងៃស្អែក",
  colors: [
    {
      name: "Midnight Navy",
      hex: "#101C35",
      usage: "Main Brand Color · Headers & Primary Text",
    },
    {
      name: "Electric Cyan",
      hex: "#16B9E8",
      usage: "Accent Color · Subtle Highlights",
    },
    {
      name: "Pure White",
      hex: "#FFFFFF",
      usage: "Background / Contrast",
    },
    {
      name: "Slate Gray",
      hex: "#64748B",
      usage: "Secondary text, captions",
    },
    {
      name: "Ice Blue",
      hex: "#EAF4FA",
      usage: "Light backgrounds, active states",
    },
    {
      name: "Deep Black Navy",
      hex: "#080F1E",
      usage: "Dark contrast",
    },
  ],
} as const;

export function ZenoSymbol({
  size = 40,
  darkMode = true,
}: {
  size?: number;
  darkMode?: boolean;
}) {
  const bg = darkMode ? "#101C35" : "#FFFFFF";
  const zMain = darkMode ? "#FFFFFF" : "#101C35";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="ZENO University Logo"
    >
      <rect width="64" height="64" rx="12" fill={bg} />
      <path
        d="M18 19H46V24.5L26 40.5H46V46H18V40.5L38 24.5H18V19Z"
        fill={zMain}
      />
      <rect x="18" y="49" width="28" height="3" rx="1.5" fill="#16B9E8" />
    </svg>
  );
}

export default function UniversityLogo({
  size = 40,
  variant = "symbol",
  className = "",
}: UniversityLogoProps) {
  if (variant === "symbol") {
    return (
      <div className={`inline-flex shrink-0 ${className}`}>
        <ZenoSymbol size={size} darkMode={true} />
      </div>
    );
  }

  if (variant === "dark") {
    return (
      <div
        className={`inline-flex items-center gap-3 rounded-lg bg-[#080F1E] px-4 py-2.5 text-white ${className}`}
      >
        <ZenoSymbol size={size} darkMode={true} />
        <div>
          <p className="text-sm font-bold tracking-wider text-white">ZENO</p>
          <p className="text-[10px] font-medium tracking-[0.18em] text-slate-300">
            UNIVERSITY
          </p>
        </div>
      </div>
    );
  }

  if (variant === "stacked") {
    return (
      <div
        className={`inline-flex flex-col items-center gap-2 text-center ${className}`}
      >
        <ZenoSymbol size={size} darkMode={true} />
        <div>
          <p className="text-base font-bold tracking-widest text-[#101C35]">
            ZENO
          </p>
          <p className="text-[10px] font-semibold tracking-[0.22em] text-slate-500">
            UNIVERSITY
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <ZenoSymbol size={size} darkMode={true} />
      <div>
        <p className="text-base font-bold leading-tight tracking-wider text-[#101C35]">
          ZENO
        </p>
        <p className="text-[10px] font-semibold tracking-[0.18em] text-slate-500">
          UNIVERSITY
        </p>
      </div>
    </div>
  );
}
