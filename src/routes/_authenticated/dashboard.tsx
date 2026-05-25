import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import { MapPanel } from "@/components/dashboard/MapPanel";
import { NewsRail } from "@/components/dashboard/NewsRail";
import { SiteDetailPanel } from "@/components/dashboard/SiteDetailPanel";
import { UpgradeDialog } from "@/components/dashboard/UpgradeDialog";
import {
  FloatingCommodityCard,
  FloatingProductionCard,
} from "@/components/dashboard/FloatingCards";
import { StatusPanels } from "@/components/dashboard/StatusPanels";
import {
  MapSkeleton,
  NewsSkeleton,
} from "@/components/dashboard/skeletons";
import { COMMODITIES, type Commodity } from "@/data/commodities";
import type { MineralSite } from "@/data/sites";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — AfriMin" }] }),
  component: Dashboard,
});

function useFakeLoad(ms = 800) {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), ms);
    return () => clearTimeout(t);
  }, [ms]);
  return loading;
}

function Dashboard() {
  const [selected, setSelected] = useState<MineralSite | null>(null);
  const [active, setActive] = useState<Set<Commodity>>(() => new Set(COMMODITIES));
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [newsOpen, setNewsOpen] = useState(false);

  const mapLoading = useFakeLoad(900);
  const newsLoading = useFakeLoad(1100);

  const toggleCommodity = (c: Commodity) => {
    setActive((prev) => {
      const next = new Set(prev);
      if (next.has(c)) next.delete(c);
      else next.add(c);
      return next;
    });
  };

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <Topbar onUpgrade={() => setUpgradeOpen(true)} onToggleNews={() => setNewsOpen((v) => !v)} />

      <div className="flex flex-1 overflow-hidden">
        <AppSidebar />

        {/* Map as full-bleed background; everything else floats over it */}
        <main className="relative flex-1 overflow-hidden p-3">
          <div className="absolute inset-3 overflow-hidden rounded-2xl border border-border bg-card">
            {mapLoading ? (
              <MapSkeleton />
            ) : (
              <MapPanel
                selectedId={selected?.id ?? null}
                onSelect={setSelected}
                activeCommodities={active}
                toggleCommodity={toggleCommodity}
              />
            )}
            {/* Subtle vignette to lift floating UI */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(0,0,0,0.45)_100%)]" />
          </div>

          {/* Floating top-left card */}
          <div className="pointer-events-none absolute left-6 top-20 z-20 hidden md:block">
            <FloatingCommodityCard />
          </div>

          {/* Floating top-right card (hidden when detail panel is open) */}
          {!selected && (
            <div className="pointer-events-none absolute right-6 top-20 z-20 hidden md:block">
              <FloatingProductionCard />
            </div>
          )}

          {/* Detail panel slides in on right when site is selected */}
          {selected && (
            <div className="pointer-events-none absolute right-6 top-20 bottom-[200px] z-30 hidden md:block">
              <SiteDetailPanel site={selected} onClose={() => setSelected(null)} />
            </div>
          )}

          {/* Bottom floating status panels row */}
          <div className="pointer-events-none absolute inset-x-6 bottom-6 z-20">
            <div className="pointer-events-auto">
              <StatusPanels />
            </div>
          </div>

          {/* Slide-over news rail */}
          {newsOpen && (
            <>
              <div
                className="absolute inset-0 z-30 bg-black/30 backdrop-blur-[2px]"
                onClick={() => setNewsOpen(false)}
              />
              <aside className="absolute right-3 top-3 bottom-3 z-40 w-[360px] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
                {newsLoading ? (
                  <NewsSkeleton />
                ) : (
                  <NewsRail onUpgrade={() => setUpgradeOpen(true)} />
                )}
              </aside>
            </>
          )}
        </main>
      </div>

      <UpgradeDialog open={upgradeOpen} onOpenChange={setUpgradeOpen} />
    </div>
  );
}
