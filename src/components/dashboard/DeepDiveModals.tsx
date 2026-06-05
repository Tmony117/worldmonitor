import { useEffect, useRef } from "react";
import {
  X,
  FileText,
  AlertTriangle,
  BarChart3,
  Database,
  Printer,
  Download,
} from "lucide-react";

// ── Types ───────────────────────────────────────────────────────────────
export type DeepDiveModal =
  | "concessions"
  | "alerts"
  | "risk"
  | "mineral"
  | null;

// ── Shared Shell ────────────────────────────────────────────────────────
function ModalShell({
  open,
  onClose,
  icon,
  title,
  badge,
  subtitle,
  theme,
  children,
}: {
  open: boolean;
  onClose: () => void;
  icon: React.ReactNode;
  title: string;
  badge: string;
  subtitle: string;
  theme: "dark" | "light";
  children: React.ReactNode;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const isDark = theme === "dark";

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center">
      {/* Overlay */}
      <div
        className={`absolute inset-0 transition-opacity duration-200 ${
          isDark ? "bg-black/60 backdrop-blur-md" : "bg-slate-900/40 backdrop-blur-sm"
        }`}
        onClick={onClose}
      />

      {/* Modal */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal
        className={`relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border shadow-2xl animate-in fade-in zoom-in-95 duration-200 focus:outline-none font-sans ${
          isDark ? "bg-card border-border text-foreground" : "bg-white border-slate-200 text-slate-900"
        }`}
      >
        {/* ── Header ─────────────────────────────────────────────── */}
        <div
          className={`flex items-start justify-between gap-4 border-b px-6 py-5 ${
            isDark ? "border-border" : "border-slate-100"
          }`}
        >
          <div className="flex items-start gap-3.5">
            {/* Icon box */}
            <div
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                isDark ? "bg-[#4f46e5]/15 text-[#818cf8]" : "bg-indigo-50 text-indigo-600"
              }`}
            >
              {icon}
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2
                  className={`font-display text-lg font-bold ${
                    isDark ? "text-foreground" : "text-slate-800"
                  }`}
                >
                  {title}
                </h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest ${
                    isDark ? "bg-[#4f46e5]/20 text-[#818cf8]" : "bg-indigo-50 text-indigo-600"
                  }`}
                >
                  {badge}
                </span>
              </div>
              <p
                className={`mt-0.5 text-[13px] ${
                  isDark ? "text-muted-foreground" : "text-slate-500"
                }`}
              >
                {subtitle}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition-colors cursor-pointer focus:outline-none ${
              isDark
                ? "bg-secondary text-muted-foreground hover:bg-muted hover:text-foreground"
                : "bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700"
            }`}
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* ── Body ───────────────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {/* ── Footer ─────────────────────────────────────────────── */}
        <div
          className={`flex items-center justify-end gap-3 border-t px-6 py-4 ${
            isDark ? "border-border" : "border-slate-100"
          }`}
        >
          <button
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              isDark
                ? "text-muted-foreground hover:bg-secondary hover:text-foreground"
                : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Printer className="h-4 w-4" />
            Generate PDF
          </button>
          <button
            className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-colors ${
              isDark
                ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-primary/10"
                : "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200"
            }`}
          >
            <Download className="h-4 w-4" />
            Export Data
          </button>
        </div>
      </div>
    </div>
  );
}

// ── MODAL A: Active Concessions ─────────────────────────────────────────
const concessionsData = [
  {
    country: "Ghana",
    count: 642,
    minerals: "Gold, Bauxite",
    level: "HIGH" as const,
  },
  {
    country: "Guinea",
    count: 518,
    minerals: "Bauxite, Iron",
    level: "HIGH" as const,
  },
  {
    country: "Burkina Faso",
    count: 403,
    minerals: "Gold, Zinc",
    level: "MODERATE" as const,
  },
  {
    country: "DRC",
    count: 389,
    minerals: "Cobalt, Copper",
    level: "HIGH" as const,
  },
  {
    country: "Zambia",
    count: 312,
    minerals: "Copper, Manganese",
    level: "MODERATE" as const,
  },
  {
    country: "Tanzania",
    count: 276,
    minerals: "Gold, Diamond",
    level: "MODERATE" as const,
  },
  {
    country: "South Africa",
    count: 248,
    minerals: "Platinum, Chrome",
    level: "HIGH" as const,
  },
];

function LevelBadge({ level, theme }: { level: "HIGH" | "MODERATE" | "LOW"; theme: "dark" | "light" }) {
  const isDark = theme === "dark";
  const map = {
    HIGH: isDark
      ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
      : "bg-emerald-50 text-emerald-600 border-emerald-200",
    MODERATE: isDark
      ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
      : "bg-amber-50 text-amber-600 border-amber-200",
    LOW: isDark
      ? "bg-muted text-muted-foreground border-border"
      : "bg-slate-100 text-slate-500 border-slate-200",
  };
  return (
    <span
      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest ${map[level]}`}
    >
      {level}
    </span>
  );
}

function ConcessionsContent({ theme }: { theme: "dark" | "light" }) {
  const isDark = theme === "dark";
  return (
    <div className={`overflow-hidden rounded-xl border ${isDark ? "border-border" : "border-slate-200"}`}>
      <table className="w-full text-sm">
        <thead>
          <tr className={`border-b ${isDark ? "border-border bg-secondary/30" : "border-slate-100 bg-slate-50/80"}`}>
            <th className={`px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest ${isDark ? "text-muted-foreground" : "text-slate-400"}`}>
              Country
            </th>
            <th className={`px-4 py-3 text-center text-[11px] font-bold uppercase tracking-widest ${isDark ? "text-muted-foreground" : "text-slate-400"}`}>
              Active Concessions
            </th>
            <th className={`px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest ${isDark ? "text-muted-foreground" : "text-slate-400"}`}>
              Main Minerals
            </th>
            <th className={`px-4 py-3 text-right text-[11px] font-bold uppercase tracking-widest ${isDark ? "text-muted-foreground" : "text-slate-400"}`}>
              Activity Level
            </th>
          </tr>
        </thead>
        <tbody className={`divide-y ${isDark ? "divide-border" : "divide-slate-100"}`}>
          {concessionsData.map((row) => (
            <tr
              key={row.country}
              className={`transition-colors ${isDark ? "hover:bg-secondary/30" : "hover:bg-slate-50/60"}`}
            >
              <td className={`px-4 py-3 font-semibold ${isDark ? "text-foreground" : "text-slate-800"}`}>
                {row.country}
              </td>
              <td className={`px-4 py-3 text-center font-mono ${isDark ? "text-muted-foreground" : "text-slate-600"}`}>
                {row.count.toLocaleString()}
              </td>
              <td className={`px-4 py-3 ${isDark ? "text-muted-foreground" : "text-slate-500"}`}>{row.minerals}</td>
              <td className="px-4 py-3 text-right">
                <LevelBadge level={row.level} theme={theme} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── MODAL B: Conflict Alerts ────────────────────────────────────────────
const incidents = [
  {
    type: "ARMED CONFLICT",
    severity: "HIGH" as const,
    severityColor: "bg-red-600 dark:bg-red-950/60 dark:text-red-200",
    typeColor: "text-red-700 dark:text-red-400",
    location: "Burkina Faso - Sahel Region",
    proximity: "12km",
    description:
      "Increased movement of non-state actors near extraction cluster C-42. Operators advised to initiate Level 3 security protocols.",
    status: "ACTIVE",
    time: "14M AGO",
    bgTint: "bg-red-50 border-red-100 dark:bg-red-950/15 dark:border-red-900/40",
  },
  {
    type: "LOCALIZED PROTEST",
    severity: "MEDIUM" as const,
    severityColor: "bg-amber-500 dark:bg-amber-950/60 dark:text-amber-200",
    typeColor: "text-amber-700 dark:text-amber-400",
    location: "Ghana - Western Region",
    proximity: "2km",
    description:
      "Community protest regarding water usage reported near G-9 concession perimeter. Access road partially blocked.",
    status: "MONITORING",
    time: "1H AGO",
    bgTint: "bg-amber-50 border-amber-100 dark:bg-amber-950/15 dark:border-amber-900/40",
  },
  {
    type: "SUPPLY ROUTE DISRUPTION",
    severity: "MEDIUM" as const,
    severityColor: "bg-amber-500 dark:bg-amber-950/60 dark:text-amber-200",
    typeColor: "text-amber-700 dark:text-amber-400",
    location: "DRC - North Kivu",
    proximity: "8km",
    description:
      "Bridge collapse reported on route N2 affecting transport of copper concentrate. Alternative route under assessment by logistics unit.",
    status: "MONITORING",
    time: "3H AGO",
    bgTint: "bg-amber-50 border-amber-100 dark:bg-amber-950/15 dark:border-amber-900/40",
  },
];

function AlertsContent({ theme }: { theme: "dark" | "light" }) {
  const isDark = theme === "dark";
  return (
    <div className="space-y-3">
      {incidents.map((inc, i) => (
        <div
          key={i}
          className={`rounded-xl border p-4 ${inc.bgTint}`}
        >
          {/* Top row */}
          <div className="flex items-center justify-between">
            <span className={`text-xs font-bold tracking-wide ${inc.typeColor}`}>
              INCIDENT: {inc.type}
            </span>
            <span
              className={`rounded-md px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white ${inc.severityColor}`}
            >
              {inc.severity}
            </span>
          </div>

          {/* Location row */}
          <div className="mt-2 flex items-center justify-between">
            <span className={`text-sm font-semibold ${isDark ? "text-foreground" : "text-slate-700"}`}>
              {inc.location}
            </span>
            <span className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? "text-muted-foreground" : "text-slate-400"}`}>
              PROXIMITY: {inc.proximity}
            </span>
          </div>

          {/* Description */}
          <p className={`mt-2.5 text-[13px] leading-relaxed ${isDark ? "text-muted-foreground" : "text-slate-600"}`}>
            {inc.description}
          </p>

          {/* Status */}
          <div className={`mt-3 text-[10px] font-bold uppercase tracking-[0.15em] ${isDark ? "text-muted-foreground/60" : "text-slate-400"}`}>
            STATUS: {inc.status} • REPORTED {inc.time}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── MODAL C: Country Risk Score ─────────────────────────────────────────
const riskMetrics = [
  { label: "Political Stability", value: 82, color: "text-emerald-500 dark:text-emerald-400" },
  { label: "Inflation Risk", value: 61, color: "text-amber-600 dark:text-amber-400" },
  { label: "Regulatory Volatility", value: 22, color: "text-emerald-500 dark:text-emerald-400" },
  { label: "Resource Nationalism", value: 14, color: "text-emerald-500 dark:text-emerald-400" },
];

function RiskGaugeSVG({ theme }: { theme: "dark" | "light" }) {
  const isDark = theme === "dark";
  // Semi-circle gauge pointing to 2.4 on a 0-5 scale
  const score = 2.4;
  const angle = -90 + (score / 5) * 180; // -90 to +90 degrees
  const cx = 120,
    cy = 110,
    r = 80;

  // Arc helper
  const arcPath = (startAngle: number, endAngle: number, radius: number) => {
    const s = ((startAngle - 90) * Math.PI) / 180;
    const e = ((endAngle - 90) * Math.PI) / 180;
    const x1 = cx + radius * Math.cos(s);
    const y1 = cy + radius * Math.sin(s);
    const x2 = cx + radius * Math.cos(e);
    const y2 = cy + radius * Math.sin(e);
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`;
  };

  // Needle end point
  const needleAngle = ((angle - 90) * Math.PI) / 180;
  const nx = cx + (r - 10) * Math.cos(needleAngle);
  const ny = cy + (r - 10) * Math.sin(needleAngle);

  return (
    <svg viewBox="0 0 240 150" className="mx-auto w-full max-w-[220px]">
      {/* Background arc */}
      <path
        d={arcPath(-90, 90, r)}
        fill="none"
        stroke={isDark ? "oklch(0.32 0.014 130)" : "#e2e8f0"}
        strokeWidth="14"
        strokeLinecap="round"
      />
      {/* Green segment */}
      <path
        d={arcPath(-90, -30, r)}
        fill="none"
        stroke={isDark ? "oklch(0.66 0.13 158)" : "#22c55e"}
        strokeWidth="14"
        strokeLinecap="round"
      />
      {/* Orange segment */}
      <path
        d={arcPath(-30, 30, r)}
        fill="none"
        stroke={isDark ? "oklch(0.72 0.13 65)" : "#f59e0b"}
        strokeWidth="14"
        strokeLinecap="round"
      />
      {/* Red segment */}
      <path
        d={arcPath(30, 90, r)}
        fill="none"
        stroke={isDark ? "oklch(0.62 0.22 27)" : "#ef4444"}
        strokeWidth="14"
        strokeLinecap="round"
      />

      {/* Needle */}
      <line
        x1={cx}
        y1={cy}
        x2={nx}
        y2={ny}
        stroke={isDark ? "oklch(0.95 0.01 90)" : "#334155"}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx={cx} cy={cy} r="5" fill={isDark ? "oklch(0.95 0.01 90)" : "#334155"} />

      {/* Score text */}
      <text
        x={cx}
        y={cy + 30}
        textAnchor="middle"
        className={`font-display text-3xl font-bold ${isDark ? "fill-white" : "fill-slate-800"}`}
        fontSize="28"
        fontWeight="700"
      >
        {score.toFixed(1)}
      </text>

      {/* Labels */}
      <text x="30" y="140" fontSize="9" className={isDark ? "fill-slate-500" : "fill-slate-400"} fontWeight="600">
        LOW
      </text>
      <text x={cx} y="140" textAnchor="middle" fontSize="9" className={isDark ? "fill-slate-500" : "fill-slate-400"} fontWeight="600">
        MODERATE
      </text>
      <text x="210" y="140" textAnchor="end" fontSize="9" className={isDark ? "fill-slate-500" : "fill-slate-400"} fontWeight="600">
        HIGH
      </text>
    </svg>
  );
}

function RiskContent({ theme }: { theme: "dark" | "light" }) {
  const isDark = theme === "dark";
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Left — Metrics */}
      <div>
        <h3 className={`mb-3 text-xs font-bold uppercase tracking-widest ${isDark ? "text-muted-foreground" : "text-slate-400"}`}>
          Risk Metrics
        </h3>
        <div className={`divide-y rounded-xl border ${isDark ? "border-border divide-border" : "border-slate-200 divide-slate-100"}`}>
          {riskMetrics.map((m) => (
            <div
              key={m.label}
              className="flex items-center justify-between px-4 py-3.5"
            >
              <span className={`text-sm font-medium ${isDark ? "text-muted-foreground" : "text-slate-700"}`}>
                {m.label}
              </span>
              <span className={`font-mono text-sm font-bold ${m.color}`}>
                {m.value}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Right — Gauge */}
      <div className={`flex flex-col items-center rounded-xl p-5 ${isDark ? "bg-secondary/20" : "bg-slate-50"}`}>
        <h3 className={`mb-4 text-xs font-bold uppercase tracking-widest ${isDark ? "text-muted-foreground" : "text-slate-400"}`}>
          Overall Risk Gauge
        </h3>
        <RiskGaugeSVG theme={theme} />
        {/* Segment legend */}
        <div className="mt-4 flex items-center gap-4">
          {[
            { label: "Low", color: isDark ? "bg-emerald-500" : "bg-emerald-500" },
            { label: "Moderate", color: isDark ? "bg-amber-500" : "bg-amber-500" },
            { label: "High", color: isDark ? "bg-red-500" : "bg-red-500" },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-1.5">
              <div className={`h-2.5 w-8 rounded-full ${s.color}`} />
              <span className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? "text-muted-foreground" : "text-slate-400"}`}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── MODAL D: Mineral Distribution ───────────────────────────────────────
const deposits = [
  { label: "Gold", pct: 48 },
  { label: "Bauxite", pct: 23 },
  { label: "Lithium", pct: 15 },
];

const hotspots = [
  "Obuasi Belt, Ghana",
  "Sangarédi, Guinea",
  "Damang, Ghana",
];

// Simple SVG trend chart (two splines)
function TrendChart({ theme }: { theme: "dark" | "light" }) {
  const isDark = theme === "dark";
  const w = 560, h = 140;
  // Gold/Lithium trend line
  const goldPoints = [
    [0, 90], [60, 75], [120, 80], [180, 55], [240, 60], [300, 42], [360, 50], [420, 35], [480, 40], [w, 28],
  ];
  // Iron Ore trend line
  const ironPoints = [
    [0, 100], [60, 95], [120, 88], [180, 92], [240, 78], [300, 85], [360, 72], [420, 80], [480, 68], [w, 75],
  ];

  // Smooth spline via catmull-rom → cubic bezier approximation
  const toSmoothPath = (pts: number[][]) => {
    if (pts.length < 2) return "";
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
      const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
      const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
      const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2[0]} ${p2[1]}`;
    }
    return d;
  };

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" preserveAspectRatio="none">
      {/* Grid lines */}
      {[0, 1, 2, 3, 4].map((i) => (
        <line
          key={i}
          x1="0"
          y1={i * 35}
          x2={w}
          y2={i * 35}
          stroke={isDark ? "oklch(0.26 0.014 130)" : "#f1f5f9"}
          strokeWidth="1"
        />
      ))}

      {/* Gold/Lithium line */}
      <path
        d={toSmoothPath(goldPoints)}
        fill="none"
        stroke={isDark ? "oklch(0.66 0.13 158)" : "#6366f1"}
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Iron Ore line */}
      <path
        d={toSmoothPath(ironPoints)}
        fill="none"
        stroke={isDark ? "oklch(0.72 0.13 65)" : "#92400e"}
        strokeWidth="2"
        strokeDasharray="6 4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MineralContent({ theme }: { theme: "dark" | "light" }) {
  const isDark = theme === "dark";
  return (
    <div className="space-y-5">
      {/* Upper split */}
      <div className="grid gap-5 md:grid-cols-2">
        {/* Left — Deposit breakdown */}
        <div>
          <h3 className={`mb-3 text-xs font-bold uppercase tracking-widest ${isDark ? "text-muted-foreground" : "text-slate-400"}`}>
            Deposit Breakdown
          </h3>
          <div className="space-y-3">
            {deposits.map((d) => (
              <div key={d.label}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className={`font-medium ${isDark ? "text-muted-foreground" : "text-slate-700"}`}>{d.label}</span>
                  <span className={`font-mono font-bold ${isDark ? "text-foreground" : "text-slate-600"}`}>
                    {d.pct}%
                  </span>
                </div>
                <div className={`h-2 overflow-hidden rounded-full ${isDark ? "bg-background" : "bg-slate-100"}`}>
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      isDark ? "bg-primary" : "bg-indigo-600"
                    }`}
                    style={{ width: `${d.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right — Geographic Hotspots */}
        <div className={`rounded-xl p-4 ${isDark ? "bg-secondary/20" : "bg-slate-50"}`}>
          <h3 className={`mb-3 text-xs font-bold uppercase tracking-widest ${isDark ? "text-muted-foreground" : "text-slate-400"}`}>
            Geographic Hotspots
          </h3>
          <ul className="space-y-2.5">
            {hotspots.map((h) => (
              <li key={h} className={`flex items-center gap-2.5 text-sm ${isDark ? "text-muted-foreground" : "text-slate-700"}`}>
                <span className={`h-2 w-2 shrink-0 rounded-full ${isDark ? "bg-primary" : "bg-indigo-600"}`} />
                {h}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Lower — Trend chart */}
      <div className={`rounded-xl border p-4 ${isDark ? "border-border" : "border-slate-200"}`}>
        <h3 className={`mb-3 text-xs font-bold uppercase tracking-widest ${isDark ? "text-muted-foreground" : "text-slate-400"}`}>
          Trend Layer (Market Confidence)
        </h3>
        <div className="h-[140px]">
          <TrendChart theme={theme} />
        </div>
        {/* Legend */}
        <div className="mt-3 flex items-center justify-end gap-5">
          <div className="flex items-center gap-2">
            <div className={`h-0.5 w-5 rounded ${isDark ? "bg-primary" : "bg-indigo-600"}`} />
            <span className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? "text-muted-foreground/60" : "text-slate-500"}`}>
              Gold / Lithium
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div
              className="h-0.5 w-5 rounded"
              style={{
                backgroundImage: isDark
                  ? "repeating-linear-gradient(to right, oklch(0.72 0.13 65) 0 4px, transparent 4px 7px)"
                  : "repeating-linear-gradient(to right, #92400e 0 4px, transparent 4px 7px)",
              }}
            />
            <span className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? "text-muted-foreground/60" : "text-slate-500"}`}>
              Iron Ore
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── EXPORT: Root Multiplexer ────────────────────────────────────────────
export function DeepDiveModals({
  activeModal,
  onClose,
  theme = "dark",
}: {
  activeModal: DeepDiveModal;
  onClose: () => void;
  theme?: "dark" | "light";
}) {
  return (
    <>
      <ModalShell
        open={activeModal === "concessions"}
        onClose={onClose}
        icon={<FileText className="h-5 w-5" />}
        title="Active Concessions"
        badge="LIVE DATABASE"
        subtitle="Full database of validated mineral concessions across primary African markets."
        theme={theme}
      >
        <ConcessionsContent theme={theme} />
      </ModalShell>

      <ModalShell
        open={activeModal === "alerts"}
        onClose={onClose}
        icon={<AlertTriangle className="h-5 w-5" />}
        title="Conflict Alerts"
        badge="SECURITY FEED"
        subtitle="Incident monitoring and operational risk logging."
        theme={theme}
      >
        <AlertsContent theme={theme} />
      </ModalShell>

      <ModalShell
        open={activeModal === "risk"}
        onClose={onClose}
        icon={<BarChart3 className="h-5 w-5" />}
        title="Country Risk Score"
        badge="FISCAL ANALYSIS"
        subtitle="Ghana Security & Stability Metrics"
        theme={theme}
      >
        <RiskContent theme={theme} />
      </ModalShell>

      <ModalShell
        open={activeModal === "mineral"}
        onClose={onClose}
        icon={<Database className="h-5 w-5" />}
        title="Mineral Distribution"
        badge="GEO INTEL"
        subtitle="Exploration and deposit telemetry."
        theme={theme}
      >
        <MineralContent theme={theme} />
      </ModalShell>
    </>
  );
}
