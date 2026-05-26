import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import { MapPanel } from "@/components/dashboard/MapPanel";
import { NewsRail } from "@/components/dashboard/NewsRail";
import { SiteDetailPanel } from "@/components/dashboard/SiteDetailPanel";
import { UpgradeDialog } from "@/components/dashboard/UpgradeDialog";
import { SettingsSheet } from "@/components/dashboard/SettingsSheet";
import { ShortcutsDialog } from "@/components/dashboard/ShortcutsDialog";
import {
  FloatingCommodityCard,
  FloatingProductionCard,
} from "@/components/dashboard/FloatingCards";
import { StatusPanels } from "@/components/dashboard/StatusPanels";
import { MapSkeleton, NewsSkeleton } from "@/components/dashboard/skeletons";
import { COMMODITIES, type Commodity } from "@/data/commodities";
import type { MineralSite } from "@/data/sites";
import { useDashboardSettings } from "@/hooks/use-dashboard-settings";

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
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const { settings } = useDashboardSettings();
  const mapLoading = useFakeLoad(900);
  const newsLoading = useFakeLoad(1100);

  // Keyboard shortcuts: "," opens settings, "?" opens shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (target?.isContentEditable) return;
      if (e.key === ",") {
        e.preventDefault();
        setSettingsOpen((v) => !v);
      } else if (e.key === "?" || (e.shiftKey && e.key === "/")) {
        e.preventDefault();
        setHelpOpen((v) => !v);
      } else if (e.key === "Escape") {
        setSelected(null);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const toggleCommodity = (c: Commodity) => {
    setActive((prev) => {
      const next = new Set(prev);
      if (next.has(c)) next.delete(c);
      else next.add(c);
      return next;
    });
  };

  const setAllCommodities = (all: boolean) => {
    setActive(all ? new Set(COMMODITIES) : new Set());
  };

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <Topbar
        onUpgrade={() => setUpgradeOpen(true)}
        onToggleNews={() => setNewsOpen((v) => !v)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <div className="flex flex-1 overflow-hidden">
        <AppSidebar
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenHelp={() => setHelpOpen(true)}
        />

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
                setAllCommodities={setAllCommodities}
              />
            )}
            {settings.showVignette && (
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(0,0,0,0.45)_100%)]" />
            )}
          </div>

          {settings.showCommodityCard && (
            <div className="pointer-events-none absolute left-6 top-20 z-20 hidden md:block">
              <FloatingCommodityCard />
            </div>
          )}

          {settings.showProductionCard && !selected && (
            <div className="pointer-events-none absolute right-6 top-20 z-20 hidden md:block">
              <FloatingProductionCard />
            </div>
          )}

          {selected && (
            <div className="pointer-events-none absolute right-6 top-20 bottom-[200px] z-30 hidden md:block">
              <SiteDetailPanel site={selected} onClose={() => setSelected(null)} />
            </div>
          )}

          {settings.showStatusPanels && (
            <div className="pointer-events-none absolute inset-x-6 bottom-6 z-20">
              <div className="pointer-events-auto">
                <StatusPanels />
              </div>
            </div>
          )}

          {newsOpen && (
            <>
              <div
                className="absolute inset-0 z-30 bg-black/30 backdrop-blur-[2px]"
                onClick={() => setNewsOpen(false)}
              />
              <aside className="absolute right-3 top-3 bottom-3 z-40 w-[380px] max-w-[92vw] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
                {newsLoading ? (
                  <NewsSkeleton />
                ) : (
                  <NewsRail onUpgrade={() => setUpgradeOpen(true)} onClose={() => setNewsOpen(false)} />
                )}
              </aside>
            </>
          )}
        </main>
      </div>

      <UpgradeDialog open={upgradeOpen} onOpenChange={setUpgradeOpen} />
      <SettingsSheet
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        activeCommodities={active}
        toggleCommodity={toggleCommodity}
        setAllCommodities={setAllCommodities}
      />
      <ShortcutsDialog open={helpOpen} onOpenChange={setHelpOpen} />
    </div>
  );
}
