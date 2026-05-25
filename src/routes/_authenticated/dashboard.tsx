import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import { MapPanel } from "@/components/dashboard/MapPanel";
import { NewsRail } from "@/components/dashboard/NewsRail";
import { SiteDetailStrip } from "@/components/dashboard/SiteDetailStrip";
import { UpgradeDialog } from "@/components/dashboard/UpgradeDialog";
import {
  FloatingCommodityCard,
  FloatingProductionCard,
} from "@/components/dashboard/FloatingCards";
import { StatusPanels } from "@/components/dashboard/StatusPanels";
import {
  MapSkeleton,
  NewsSkeleton,
  DetailSkeleton,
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

  const mapLoading = useFakeLoad(900);
  const newsLoading = useFakeLoad(1100);
  const panelsLoading = useFakeLoad(700);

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
      <Topbar onUpgrade={() => setUpgradeOpen(true)} />

      <div className="flex flex-1 overflow-hidden">
        <AppSidebar />

        <main className="flex flex-1 gap-3 overflow-hidden p-3">
          {/* Left: map + bottom panels */}
          <section className="flex min-w-0 flex-1 flex-col gap-3 overflow-hidden">
            <div className="relative min-h-0 flex-1">
              {mapLoading ? (
                <MapSkeleton />
              ) : (
                <>
                  <MapPanel
                    selectedId={selected?.id ?? null}
                    onSelect={setSelected}
                    activeCommodities={active}
                    toggleCommodity={toggleCommodity}
                  />
                  {/* Floating overlay cards */}
                  <div className="pointer-events-none absolute left-4 top-20 z-20 hidden md:block">
                    <FloatingCommodityCard />
                  </div>
                  <div className="pointer-events-none absolute right-4 top-20 z-20 hidden md:block">
                    <FloatingProductionCard />
                  </div>
                  {/* Detail strip floats over the map bottom when a site is picked */}
                  {selected && (
                    <div className="absolute inset-x-4 bottom-4 z-20">
                      <div className="rounded-xl border border-border bg-card/85 shadow-2xl backdrop-blur-xl">
                        <SiteDetailStrip
                          site={selected}
                          onClose={() => setSelected(null)}
                        />
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="shrink-0">
              {panelsLoading ? <PanelsSkeleton /> : <StatusPanels />}
            </div>
          </section>

          {/* Right: news rail */}
          <aside className="hidden w-[340px] shrink-0 xl:block">
            {newsLoading ? (
              <div className="h-full rounded-lg border border-border bg-card">
                <NewsSkeleton />
              </div>
            ) : (
              <NewsRail onUpgrade={() => setUpgradeOpen(true)} />
            )}
          </aside>
        </main>
      </div>

      <UpgradeDialog open={upgradeOpen} onOpenChange={setUpgradeOpen} />
    </div>
  );
}

function PanelsSkeleton() {
  const spans = ["md:col-span-3", "md:col-span-5", "md:col-span-2", "md:col-span-2"];
  return (
    <div className="grid grid-cols-12 gap-3">
      {spans.map((span, i) => (
        <div
          key={i}
          className={`col-span-12 ${span} h-[148px] animate-pulse rounded-xl border border-border bg-card/60`}
        />
      ))}
    </div>
  );
}
