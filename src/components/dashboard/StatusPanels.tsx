import { MoreHorizontal, AlertTriangle, ArrowRight } from "lucide-react";
import { SITES } from "@/data/sites";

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

export function StatusPanels() {
  const shipments = SITES.slice(0, 5);
  return (
    <div className="grid grid-cols-12 gap-3">
      {/* Status overview + forecast (col-span-3) */}
      <div className="col-span-12 md:col-span-3 space-y-3">
        <Panel title="Status overview" right={<span className="font-mono text-xs text-muted-foreground">{SITES.length}</span>}>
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
        </Panel>

        <Panel title="Output forecast">
          <div className="flex h-[64px] items-end gap-2">
            {[28, 36, 22, 48, 30, 52, 38].map((h, i) => (
              <div key={i} className="relative flex-1">
                <div
                  className={`w-full rounded-sm ${i === 3 ? "bg-primary" : "bg-secondary"}`}
                  style={{ height: `${h}px` }}
                />
                {i === 3 && (
                  <div className="absolute -top-5 left-1/2 -translate-x-1/2 rounded bg-card px-1.5 py-0.5 font-mono text-[9px] shadow ring-1 ring-border">
                    12.2k
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
            {["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"].map((m) => (
              <span key={m}>{m}</span>
            ))}
          </div>
        </Panel>
      </div>

      {/* Realtime shipments */}
      <div className="col-span-12 md:col-span-5">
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
              <li
                key={s.id}
                className="grid grid-cols-[24px_1fr_auto] items-center gap-3 py-2 text-xs"
              >
                <span className="grid h-5 w-5 place-items-center rounded-md bg-secondary font-mono text-[10px] text-muted-foreground">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <div className="font-mono text-[11px] text-muted-foreground">
                    #{1230000 + i}
                  </div>
                  <div className="truncate">
                    {s.name}{" "}
                    <span className="text-muted-foreground">
                      → {s.country}
                    </span>
                  </div>
                </div>
                <StatusPill status={s.status} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      {/* System health */}
      <div className="col-span-12 md:col-span-2">
        <Panel title="Market health">
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { l: "Cu", v: "100%" },
              { l: "Au", v: "92%" },
              { l: "Li", v: "45%" },
            ].map((x) => (
              <div
                key={x.l}
                className="rounded-md bg-secondary/60 p-2 text-center"
              >
                <div className="font-display text-sm font-semibold">{x.v}</div>
                <div className="text-[9px] uppercase tracking-widest text-muted-foreground">
                  {x.l}
                </div>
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
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${m.v}%`, background: m.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Alerts */}
      <div className="col-span-12 md:col-span-2">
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
      </div>
    </div>
  );
}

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
    <div className="rounded-xl border border-border bg-card/80 p-3 backdrop-blur">
      <div className="mb-2 flex items-center justify-between">
        <div className="font-display text-xs font-semibold tracking-wide">{title}</div>
        {right ?? (
          <button className="text-muted-foreground hover:text-foreground">
            <MoreHorizontal className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      {children}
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
