import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, TrendingUp, TrendingDown } from "lucide-react";
import type { MineralSite } from "@/data/sites";
import { COMMODITY_COLORS } from "@/data/commodities";

export function SiteDetailStrip({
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

  return (
    <div className="flex h-full items-stretch gap-0 overflow-hidden rounded-lg border border-border bg-card">
      {/* Color spine */}
      <div
        className="w-1 shrink-0"
        style={{ background: COMMODITY_COLORS[site.commodity], boxShadow: `inset 0 0 12px ${COMMODITY_COLORS[site.commodity]}` }}
      />

      <div className="flex flex-1 items-center gap-6 overflow-x-auto px-5">
        <div className="min-w-[180px]">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
            {site.country} · {site.commodity}
          </div>
          <div className="font-display text-lg font-semibold">{site.name}</div>
          <div className="text-xs text-muted-foreground">{site.operator}</div>
        </div>

        <Divider />

        <Field label="Status">
          <StatusBadge status={site.status} />
        </Field>
        <Field label="Reserves">
          <span className="font-mono text-sm tabular">{site.reservesT}</span>
        </Field>
        <Field label="Grade">
          <span className="font-mono text-sm tabular">{site.grade}</span>
        </Field>
        <Field label="Coords">
          <span className="font-mono text-xs tabular text-muted-foreground">
            {site.lat.toFixed(2)}, {site.lng.toFixed(2)}
          </span>
        </Field>

        <Divider />

        <div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
            14-day price
          </div>
          <div className="mt-1 flex items-center gap-3">
            <Sparkline data={site.priceTrend} up={up} />
            <div
              className={
                "flex items-center gap-1 font-mono text-sm tabular " +
                (up ? "text-primary" : "text-destructive")
              }
            >
              {up ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
              {up ? "+" : ""}
              {delta.toFixed(2)}%
            </div>
          </div>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <Button size="sm" variant="outline" className="border-border">
            Open site report
          </Button>
          <Button size="sm" variant="ghost" onClick={onClose} className="text-muted-foreground">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function Divider() {
  return <div className="h-10 w-px shrink-0 bg-border" />;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-[80px]">
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="mt-1">{children}</div>
    </div>
  );
}

function StatusBadge({ status }: { status: MineralSite["status"] }) {
  const map: Record<MineralSite["status"], string> = {
    Producing: "bg-primary/15 text-primary border-primary/30",
    Development: "bg-accent/15 text-accent border-accent/30",
    Exploration: "bg-secondary text-foreground border-border",
    "Care & Maintenance": "bg-destructive/15 text-destructive border-destructive/30",
  };
  return (
    <Badge className={`${map[status]} border text-[10px] uppercase tracking-widest`}>
      {status}
    </Badge>
  );
}

function Sparkline({ data, up }: { data: number[]; up: boolean }) {
  const w = 120;
  const h = 32;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * h;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  const color = up ? "var(--primary)" : "var(--destructive)";
  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <polyline
        points={`0,${h} ${pts} ${w},${h}`}
        fill={color}
        opacity={0.15}
      />
    </svg>
  );
}
