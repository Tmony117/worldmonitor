import { MoreHorizontal, TrendingUp } from "lucide-react";
import { SITES } from "@/data/sites";
import { COMMODITY_COLORS, type Commodity } from "@/data/commodities";

function topCommodities() {
  const counts = new Map<Commodity, number>();
  SITES.forEach((s) => counts.set(s.commodity, (counts.get(s.commodity) ?? 0) + 1));
  const arr = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);
  const max = Math.max(...arr.map((x) => x[1]));
  return arr.map(([c, n]) => ({ c, n, pct: Math.round((n / max) * 100) }));
}

export function FloatingCommodityCard() {
  const items = topCommodities();
  const total = SITES.length;
  return (
    <div className="pointer-events-auto flex h-full w-full flex-col rounded-2xl border border-border/70 bg-card/85 p-4 shadow-2xl backdrop-blur-xl">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            Active Concessions
          </div>
          <div className="mt-1 flex items-baseline gap-1.5 font-display">
            <span className="text-3xl font-semibold tabular">{total}</span>
            <span className="text-xs text-muted-foreground">/ 1,500 tracked</span>
          </div>
        </div>
        <button className="text-muted-foreground hover:text-foreground">
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
          style={{ width: "78%" }}
        />
      </div>
      <div className="mt-1.5 text-[11px] text-muted-foreground">
        318 in development / exploration
      </div>

      <div className="mt-3 space-y-1.5 border-t border-border/60 pt-3">
        {items.map((it) => (
          <div
            key={it.c}
            className="flex items-center justify-between rounded-md px-2 py-1.5 hover:bg-secondary/60"
          >
            <span className="flex items-center gap-2 text-xs">
              <span
                className="h-2 w-2 rounded-sm"
                style={{ background: COMMODITY_COLORS[it.c] }}
              />
              {it.c}
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">
              {it.n} sites
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FloatingProductionCard() {
  return (
    <div className="pointer-events-auto flex h-full w-full flex-col rounded-2xl border border-border/70 bg-card/85 p-4 shadow-2xl backdrop-blur-xl">
      <div className="flex items-start justify-between">
        <div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          Production index
        </div>
        <button className="text-muted-foreground hover:text-foreground">
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-1 font-display text-3xl font-semibold tabular">98.2%</div>
      <div className="mt-1 flex items-center gap-1 text-[11px] text-primary">
        <TrendingUp className="h-3 w-3" /> +2.1% vs last quarter
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-gradient-to-r from-primary via-accent to-[oklch(0.7_0.13_30)]"
          style={{ width: "92%" }}
        />
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 border-t border-border/60 pt-3 text-center">
        {[
          { l: "Gold", v: "$2,395" },
          { l: "Cu", v: "$8.54" },
          { l: "Li", v: "$13.8" },
        ].map((x) => (
          <div key={x.l}>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
              {x.l}
            </div>
            <div className="font-mono text-xs">{x.v}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
