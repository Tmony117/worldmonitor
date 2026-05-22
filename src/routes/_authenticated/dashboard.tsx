import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import { MapPanel } from "@/components/dashboard/MapPanel";
import { NewsRail } from "@/components/dashboard/NewsRail";
import { SiteDetailStrip } from "@/components/dashboard/SiteDetailStrip";
import { UpgradeDialog } from "@/components/dashboard/UpgradeDialog";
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
  const detailLoading = useFakeLoad(700);

  const toggleCommodity = (c: Commodity) => {
    setActive((prev) => {
      const next = new Set(prev);
      if (next.has(c)) next.delete(c);
      else next.add(c);
      return next;
    });
  };

  const showDetail = selected !== null;

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <Topbar onUpgrade={() => setUpgradeOpen(true)} />

      <div className="flex flex-1 overflow-hidden">
        <AppSidebar />

        <main className="flex flex-1 gap-3 overflow-hidden p-3">
          {/* Left: map + detail */}
          <section className="flex min-w-0 flex-1 flex-col gap-3">
            <div className="min-h-0 flex-1">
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
            </div>

            <div className={"shrink-0 transition-all " + (showDetail || detailLoading ? "h-[112px]" : "h-0")}>
              {detailLoading ? (
                <DetailSkeleton />
              ) : showDetail && selected ? (
                <SiteDetailStrip site={selected} onClose={() => setSelected(null)} />
              ) : null}
            </div>
          </section>

          {/* Right: news rail */}
          <aside className="hidden w-[360px] shrink-0 xl:block">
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
