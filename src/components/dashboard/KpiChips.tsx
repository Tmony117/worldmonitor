import { Truck, PackageCheck, AlertTriangle, Gauge } from "lucide-react";
import type { DeepDiveModal } from "@/components/dashboard/DeepDiveModals";

const kpis: {
  label: string;
  value: string;
  icon: typeof Truck;
  tint: string;
  modal: DeepDiveModal;
}[] = [
  { label: "Active Concessions", value: "1,284", icon: Truck, tint: "text-primary", modal: "concessions" },
  { label: "Market Momentum", value: "+8.2% Gold", icon: PackageCheck, tint: "text-accent", modal: "mineral" },
  { label: "Conflicts Alerts", value: "12", icon: AlertTriangle, tint: "text-destructive", modal: "alerts" },
  { label: "Risk Score", value: "2.4 / 5.0", icon: Gauge, tint: "text-primary", modal: "risk" },
];

export function KpiChips({ onChipClick }: { onChipClick?: (modal: DeepDiveModal) => void }) {
  return (
    <div className="hidden items-center gap-2 lg:flex">
      {kpis.map((k) => (
        <button
          key={k.label}
          onClick={() => onChipClick?.(k.modal)}
          className="flex items-center gap-2 rounded-lg border border-border bg-card/70 px-3 py-1.5 backdrop-blur transition-all hover:bg-card hover:shadow-md hover:border-primary/30 cursor-pointer"
        >
          <k.icon className={`h-4 w-4 ${k.tint}`} />
          <div className="leading-tight text-left">
            <div className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {k.label}
            </div>
            <div className="font-display text-sm font-semibold tabular">{k.value}</div>
          </div>
        </button>
      ))}
    </div>
  );
}
