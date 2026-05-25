import { useState } from "react";
import { X, TrendingUp, TrendingDown, MapPin, Building2, FileBarChart, Download } from "lucide-react";
import type { MineralSite } from "@/data/sites";
import { COMMODITY_COLORS } from "@/data/commodities";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function SiteDetailPanel({
  site,
  onClose,
}: {
  site: MineralSite;
  onClose: () => void;
}) {
  const first = site.priceTrend[0];
  const last = site.priceTrend[site.priceTrend.length - 1];
  const delta = ((last - first) / first) * 100;
  const up = delta >= 0;
  const color = COMMODITY_COLORS[site.commodity];

  // Scenario sliders
  const [capacity, setCapacity] = useState([78]);
  const [gradeMin, setGradeMin] = useState([35]);
  const [esg, setEsg] = useState([62]);
  const [royalty, setRoyalty] = useState([8]);

  // Derived "modeled output"
  const npv = Math.round(
    (capacity[0] / 100) * (1 + (gradeMin[0] - 30) / 200) * (1 - royalty[0] / 100) * 1240,
  );

  return (
    <div className="pointer-events-auto flex h-full w-[360px] flex-col overflow-hidden rounded-2xl border border-border/70 bg-card/90 shadow-2xl backdrop-blur-xl">
      {/* Header */}
      <div className="relative shrink-0 border-b border-border/60 p-4">
        <div
          className="absolute inset-x-0 top-0 h-[3px]"
          style={{ background: color, boxShadow: `0 0 14px ${color}` }}
        />
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              <MapPin className="h-3 w-3" /> {site.country}
              <span className="text-foreground/40">·</span>
              <span style={{ color }}>{site.commodity}</span>
            </div>
            <div className="mt-1 font-display text-xl font-semibold leading-tight">
              {site.name}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Building2 className="h-3 w-3" /> {site.operator}
            </div>
          </div>
          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <StatusBadge status={site.status} />
          <Badge variant="outline" className="border-border text-[10px] font-mono text-muted-foreground">
            {site.lat.toFixed(2)}, {site.lng.toFixed(2)}
          </Badge>
        </div>
      </div>

      {/* Scroll body */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* KPI grid */}
        <div className="grid grid-cols-3 gap-2">
          <KpiBox label="Reserves" value={site.reservesT} />
          <KpiBox label="Grade" value={site.grade} />
          <KpiBox
            label="14d Δ"
            value={`${up ? "+" : ""}${delta.toFixed(1)}%`}
            valueClass={up ? "text-primary" : "text-destructive"}
            icon={
              up ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )
            }
          />
        </div>

        {/* Price chart */}
        <Section title="Spot price · 14d" right={<span className="font-mono text-[11px] text-muted-foreground">${last}</span>}>
          <Sparkline data={site.priceTrend} up={up} color={color} />
        </Section>

        {/* Scenario sliders */}
        <Section title="Scenario model" right={<span className="text-[10px] uppercase tracking-widest text-accent">Live</span>}>
          <SliderRow
            label="Production capacity"
            value={capacity[0]}
            unit="%"
            onChange={setCapacity}
            min={0}
            max={100}
            color={color}
          />
          <SliderRow
            label="Min. grade threshold"
            value={gradeMin[0]}
            unit="%"
            onChange={setGradeMin}
            min={10}
            max={80}
          />
          <SliderRow
            label="ESG score floor"
            value={esg[0]}
            unit=""
            onChange={setEsg}
            min={0}
            max={100}
          />
          <SliderRow
            label="Royalty rate"
            value={royalty[0]}
            unit="%"
            onChange={setRoyalty}
            min={0}
            max={25}
            step={0.5}
          />

          <div className="mt-3 rounded-lg border border-border/60 bg-secondary/40 p-3">
            <div className="flex items-center justify-between">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                Modeled NPV (10y)
              </div>
              <span className="font-mono text-[10px] text-primary">
                {capacity[0]}% · {royalty[0]}%
              </span>
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="font-display text-2xl font-semibold tabular">
                ${npv}
              </span>
              <span className="text-xs text-muted-foreground">M USD</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-background">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.min(100, (npv / 1500) * 100)}%`,
                  background: `linear-gradient(90deg, ${color}, var(--accent))`,
                }}
              />
            </div>
          </div>
        </Section>

        {/* Risk & ops */}
        <Section title="Operational signals">
          <SignalRow label="Permit status" value="Active" tone="primary" />
          <SignalRow label="Logistics" value="Stable" tone="primary" />
          <SignalRow label="Community sentiment" value="Mixed" tone="accent" />
          <SignalRow label="Power reliability" value="92%" tone="primary" />
        </Section>
      </div>

      {/* Footer actions */}
      <div className="shrink-0 border-t border-border/60 p-3">
        <div className="flex gap-2">
          <Button size="sm" className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90">
            <FileBarChart className="mr-1.5 h-3.5 w-3.5" /> Full report
          </Button>
          <Button size="sm" variant="outline" className="border-border">
            <Download className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: MineralSite["status"] }) {
  const map: Record<MineralSite["status"], string> = {
    Producing: "bg-primary/15 text-primary border-primary/30",
    Development: "bg-accent/15 text-accent border-accent/30",
    Exploration: "bg-[oklch(0.7_0.13_30)]/15 text-[oklch(0.78_0.13_30)] border-[oklch(0.7_0.13_30)]/30",
    "Care & Maintenance": "bg-destructive/15 text-destructive border-destructive/30",
  };
  return (
    <Badge className={`${map[status]} border text-[10px] uppercase tracking-widest`}>
      {status}
    </Badge>
  );
}

function KpiBox({
  label,
  value,
  valueClass,
  icon,
}: {
  label: string;
  value: string;
  valueClass?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border/60 bg-secondary/40 p-2">
      <div className="text-[9px] uppercase tracking-widest text-muted-foreground">
        {label}
      </div>
      <div className={`mt-0.5 flex items-center gap-1 font-mono text-xs tabular ${valueClass ?? ""}`}>
        {icon}
        {value}
      </div>
    </div>
  );
}

function Section({
  title,
  right,
  children,
}: {
  title: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-4">
      <div className="mb-2 flex items-center justify-between">
        <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground/80">
          {title}
        </div>
        {right}
      </div>
      {children}
    </div>
  );
}

function SliderRow({
  label,
  value,
  unit,
  onChange,
  min,
  max,
  step = 1,
  color,
}: {
  label: string;
  value: number;
  unit: string;
  onChange: (v: number[]) => void;
  min: number;
  max: number;
  step?: number;
  color?: string;
}) {
  return (
    <div className="mb-3 last:mb-0">
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono tabular" style={{ color: color ?? "var(--foreground)" }}>
          {value}
          {unit}
        </span>
      </div>
      <Slider
        value={[value]}
        onValueChange={onChange}
        min={min}
        max={max}
        step={step}
      />
    </div>
  );
}

function SignalRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "primary" | "accent" | "destructive";
}) {
  const map = {
    primary: "text-primary bg-primary/15",
    accent: "text-accent bg-accent/15",
    destructive: "text-destructive bg-destructive/15",
  } as const;
  return (
    <div className="flex items-center justify-between border-b border-border/40 py-1.5 text-xs last:border-b-0">
      <span className="text-muted-foreground">{label}</span>
      <span className={`rounded px-1.5 py-0.5 text-[10px] uppercase tracking-widest ${map[tone]}`}>
        {value}
      </span>
    </div>
  );
}

function Sparkline({ data, up, color }: { data: number[]; up: boolean; color: string }) {
  const w = 312;
  const h = 64;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * (h - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  const stroke = up ? color : "var(--destructive)";
  return (
    <svg width="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="block">
      <defs>
        <linearGradient id="sparkFill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.3" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline
        points={`0,${h} ${pts} ${w},${h}`}
        fill="url(#sparkFill)"
      />
      <polyline
        points={pts}
        fill="none"
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
