import { Truck, PackageCheck, AlertTriangle, Gauge } from "lucide-react";

const kpis = [
  { label: "Active sites", value: "1,284", icon: Truck, tint: "text-primary" },
  { label: "Producing", value: "847", icon: PackageCheck, tint: "text-accent" },
  { label: "Incidents 24h", value: "12", icon: AlertTriangle, tint: "text-destructive" },
  { label: "Avg uptime", value: "96%", icon: Gauge, tint: "text-primary" },
];

export function KpiChips() {
  return (
    <div className="hidden items-center gap-2 lg:flex">
      {kpis.map((k) => (
        <div
          key={k.label}
          className="flex items-center gap-2 rounded-lg border border-border bg-card/70 px-3 py-1.5 backdrop-blur"
        >
          <k.icon className={`h-4 w-4 ${k.tint}`} />
          <div className="leading-tight">
            <div className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {k.label}
            </div>
            <div className="font-display text-sm font-semibold tabular">{k.value}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
