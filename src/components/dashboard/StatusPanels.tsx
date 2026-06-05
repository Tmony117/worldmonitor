import { MoreHorizontal, AlertTriangle, ArrowRight } from "lucide-react";
import { SITES } from "@/data/sites";
import { ScrollArea } from "@/components/ui/scroll-area";

const statusBreakdown = [
  { label: "Producing", color: "var(--primary)", pct: 64 },
  { label: "Development", color: "var(--accent)", pct: 18 },
  { label: "Exploration", color: "oklch(0.7 0.13 30)", pct: 12 },
  { label: "Care & Maint.", color: "oklch(0.55 0.04 130)", pct: 6 },
];

const alerts = [
  { id: "#295810357", label: "Loulo-Gounkoto", tag: "Halted", tone: "destructive" },
  { id: "#384719264", label: "Sadiola permit", tag: "Pending", tone: "accent" },
  { id: "#185739067", label: "Husab transport", tag: "Delayed", tone: "accent" },
];

function Panel({
  title,
  right,
  children,
}: {
  title: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-full w-full flex-col rounded-2xl border border-border bg-card/85 p-3 shadow-2xl backdrop-blur-xl">
      <div className="mb-2 flex shrink-0 items-center justify-between">
        <div className="font-display text-xs font-semibold tracking-wide">{title}</div>
        {right ?? (
          <button className="text-muted-foreground hover:text-foreground">
            <MoreHorizontal className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      <ScrollArea className="min-h-0 flex-1">
        {children}
      </ScrollArea>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    Producing: "bg-primary/15 text-primary border-primary/30",
    Development: "bg-accent/15 text-accent border-accent/30",
    Exploration: "bg-[oklch(0.7_0.13_30)]/15 text-[oklch(0.78_0.13_30)] border-[oklch(0.7_0.13_30)]/30",
    "Care & Maintenance": "bg-secondary text-muted-foreground border-border",
  };
  return (
    <span
      className={`rounded-md border px-1.5 py-0.5 text-[10px] uppercase tracking-widest ${
        map[status] ?? "bg-secondary text-muted-foreground border-border"
      }`}
    >
      {status === "Care & Maintenance" ? "C&M" : status}
    </span>
  );
}

export function StatusOverviewPanel() {
  return (
    <Panel
      title="Status overview"
      right={<span className="font-mono text-xs text-muted-foreground">{SITES.length}</span>}
    >
      <div className="flex h-2 overflow-hidden rounded-full">
        {statusBreakdown.map((s) => (
          <div key={s.label} style={{ width: `${s.pct}%`, background: s.color }} />
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-x-2 gap-y-1.5">
        {statusBreakdown.map((s) => (
          <div key={s.label} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span className="h-2 w-2 rounded-sm" style={{ background: s.color }} />
            {s.label}
          </div>
        ))}
      </div>
      <div className="mt-4">
        <div className="mb-1 text-[10px] uppercase tracking-widest text-muted-foreground">
          Output forecast
        </div>
        <div className="flex h-[56px] items-end gap-2">
          {[28, 36, 22, 48, 30, 52, 38].map((h, i) => (
            <div key={i} className="relative flex-1">
              <div
                className={`w-full rounded-sm ${i === 3 ? "bg-primary" : "bg-secondary"}`}
                style={{ height: `${h}px` }}
              />
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}

export function ShipmentsPanel() {
  const shipments = SITES.slice(0, 6);
  return (
    <Panel
      title="Realtime shipments"
      right={
        <button className="flex items-center gap-1 text-[11px] text-primary hover:underline">
          See all <ArrowRight className="h-3 w-3" />
        </button>
      }
    >
      <ul className="divide-y divide-border/60">
        {shipments.map((s, i) => (
          <li key={s.id} className="grid grid-cols-[24px_1fr_auto] items-center gap-3 py-2 text-xs">
            <span className="grid h-5 w-5 place-items-center rounded-md bg-secondary font-mono text-[10px] text-muted-foreground">
              {i + 1}
            </span>
            <div className="min-w-0">
              <div className="font-mono text-[11px] text-muted-foreground">#{1230000 + i}</div>
              <div className="truncate">
                {s.name} <span className="text-muted-foreground">→ {s.country}</span>
              </div>
            </div>
            <StatusPill status={s.status} />
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function MarketHealthPanel() {
  return (
    <Panel title="Market health">
      <div className="grid grid-cols-3 gap-1.5">
        {[
          { l: "Cu", v: "100%" },
          { l: "Au", v: "92%" },
          { l: "Li", v: "45%" },
        ].map((x) => (
          <div key={x.l} className="rounded-md bg-secondary/60 p-2 text-center">
            <div className="font-display text-sm font-semibold">{x.v}</div>
            <div className="text-[9px] uppercase tracking-widest text-muted-foreground">{x.l}</div>
          </div>
        ))}
      </div>
      <div className="mt-3 space-y-2">
        {[
          { l: "Logistics lag", v: 28, color: "var(--accent)" },
          { l: "Permit flow", v: 72, color: "var(--primary)" },
          { l: "Energy supply", v: 64, color: "oklch(0.7 0.13 30)" },
        ].map((m) => (
          <div key={m.l}>
            <div className="mb-0.5 flex justify-between text-[10px] text-muted-foreground">
              <span>{m.l}</span>
              <span className="font-mono">{m.v}%</span>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-secondary">
              <div className="h-full rounded-full" style={{ width: `${m.v}%`, background: m.color }} />
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function AlertsPanel() {
  return (
    <Panel title="Shipping alerts">
      <ul className="space-y-2">
        {alerts.map((a) => (
          <li
            key={a.id}
            className="flex items-start gap-2 rounded-md border border-border/60 bg-secondary/40 p-2"
          >
            <AlertTriangle
              className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                a.tone === "destructive" ? "text-destructive" : "text-accent"
              }`}
            />
            <div className="min-w-0">
              <div className="truncate text-xs">{a.label}</div>
              <div className="font-mono text-[10px] text-muted-foreground">
                {a.id} · <span className="text-foreground/70">{a.tag}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

// Kept for backward compat — composes the four panels into a row
export function StatusPanels() {
  return (
    <div className="grid grid-cols-12 gap-3">
      <div className="col-span-12 md:col-span-3"><StatusOverviewPanel /></div>
      <div className="col-span-12 md:col-span-5"><ShipmentsPanel /></div>
      <div className="col-span-12 md:col-span-2"><MarketHealthPanel /></div>
      <div className="col-span-12 md:col-span-2"><AlertsPanel /></div>
    </div>
  );
}

// 🗺️ New Panel: ArcGIS Geospatial & Environmental Overlays
export function ArcGISSpatialPanel() {
  return (
    <Panel
      title="ArcGIS Geospatial & Climate Layers"
      right={<span className="text-[10px] font-mono text-primary font-bold uppercase tracking-wider bg-primary/10 px-1.5 py-0.5 rounded border border-primary/20">ArcGIS Live</span>}
    >
      <div className="space-y-3 p-1">
        {/* Energy Grid Stress */}
        <div className="rounded-lg border border-border/40 bg-secondary/25 p-2">
          <div className="flex justify-between text-xs font-semibold">
            <span>Energy Grid Congestion</span>
            <span className="text-destructive font-mono text-[10px] uppercase">Severe Strain</span>
          </div>
          <p className="mt-1 text-[10px] text-muted-foreground">RSA Eskom load shedding: Stage 4 active. Zimbabwe ZESA hydro grid: 32% capacity.</p>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-secondary">
            <div className="h-full bg-destructive rounded-full" style={{ width: "82%" }} />
          </div>
        </div>

        {/* Forest & Land Change */}
        <div className="rounded-lg border border-border/40 bg-secondary/25 p-2">
          <div className="flex justify-between text-xs font-semibold">
            <span>Deforestation Index</span>
            <span className="text-accent font-mono text-[10px] uppercase">+2.4% Loss YTD</span>
          </div>
          <p className="mt-1 text-[10px] text-muted-foreground">Concession canopy loss: Simandou corridor high deforestation (+2.8%). Bikita Lithium concession (+1.4%).</p>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-secondary">
            <div className="h-full bg-accent rounded-full" style={{ width: "64%" }} />
          </div>
        </div>

        {/* Climate & Flood Risks */}
        <div className="rounded-lg border border-border/40 bg-secondary/25 p-2">
          <div className="flex justify-between text-xs font-semibold">
            <span>Climate Flood Threat</span>
            <span className="text-primary font-mono text-[10px] uppercase">Stable</span>
          </div>
          <p className="mt-1 text-[10px] text-muted-foreground">Lowland flood warning active for DRC Kamoa-Kakula drainage line. Other regions nominal.</p>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-secondary">
            <div className="h-full bg-primary rounded-full" style={{ width: "35%" }} />
          </div>
        </div>
      </div>
    </Panel>
  );
}

// 🚢 New Panel: AIS Maritime & Port Queues
export function AISTelemetryPanel() {
  const activeVessels = [
    { name: "MV African Ore", route: "Morebaya → Qingdao", cargo: "Iron Ore", speed: "14.2 kn", status: "En Route" },
    { name: "Bulk Kariba", route: "Durban → Rotterdam", cargo: "Copper", speed: "0.2 kn", status: "Port Congested" },
    { name: "MV Lobito Star", route: "Lobito → Baltimore", cargo: "Cobalt", speed: "15.6 kn", status: "Transiting" },
  ];

  return (
    <Panel
      title="AIS Marine Vessel Telemetry"
      right={<span className="text-[10px] font-mono text-accent font-bold uppercase tracking-wider bg-accent/10 px-1.5 py-0.5 rounded border border-accent/20">AIS Active</span>}
    >
      <div className="space-y-3 p-1">
        {/* Port queues */}
        <div className="grid grid-cols-3 gap-1 text-center">
          <div className="rounded-md border border-border/40 bg-secondary/35 p-1">
            <div className="font-mono text-xs font-bold text-destructive">12.5d</div>
            <div className="text-[9px] text-muted-foreground">Durban queue</div>
          </div>
          <div className="rounded-md border border-border/40 bg-secondary/35 p-1">
            <div className="font-mono text-xs font-bold text-primary">1.5d</div>
            <div className="text-[9px] text-muted-foreground">Lobito queue</div>
          </div>
          <div className="rounded-md border border-border/40 bg-secondary/35 p-1">
            <div className="font-mono text-xs font-bold text-accent">4.2d</div>
            <div className="text-[9px] text-muted-foreground">Morebaya queue</div>
          </div>
        </div>

        {/* Vessel tracker */}
        <div className="space-y-2">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Active Bulkers</div>
          <ul className="divide-y divide-border/60">
            {activeVessels.map((v, i) => (
              <li key={i} className="flex items-center justify-between py-1.5 text-xs">
                <div>
                  <div className="font-semibold text-foreground flex items-center gap-1.5">
                    <span className={`h-1.5 w-1.5 rounded-full ${v.status === "Port Congested" ? "bg-destructive animate-pulse" : "bg-primary animate-ping"}`} />
                    {v.name}
                  </div>
                  <div className="text-[10px] text-muted-foreground">{v.route} · {v.cargo}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-[10px] font-semibold text-foreground">{v.speed}</div>
                  <div className={`text-[9px] uppercase font-mono ${v.status === "Port Congested" ? "text-destructive" : "text-primary"}`}>{v.status}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Panel>
  );
}

