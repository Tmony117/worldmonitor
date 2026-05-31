import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { Topbar } from "@/components/dashboard/Topbar";
const MapBackground = lazy(() =>
  import("@/components/dashboard/MapBackground").then((m) => ({ default: m.MapBackground })),
);
import { NewsRail } from "@/components/dashboard/NewsRail";
import { SiteDetailPanel } from "@/components/dashboard/SiteDetailPanel";
import { UpgradeDialog } from "@/components/dashboard/UpgradeDialog";
import { SettingsSheet } from "@/components/dashboard/SettingsSheet";
import { ShortcutsDialog } from "@/components/dashboard/ShortcutsDialog";
import {
  FloatingCommodityCard,
  FloatingProductionCard,
} from "@/components/dashboard/FloatingCards";
import {
  StatusOverviewPanel,
  ShipmentsPanel,
  MarketHealthPanel,
  AlertsPanel,
} from "@/components/dashboard/StatusPanels";
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";
import { NewsSkeleton } from "@/components/dashboard/skeletons";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SlidersHorizontal,
  Check,
  RotateCcw,
  Sun,
  Moon,
  LayoutGrid,
  Maximize2,
  Minimize2,
  MousePointerClick,
  Hand,
} from "lucide-react";
import { COMMODITIES, COMMODITY_COLORS, type Commodity } from "@/data/commodities";
import type { MineralSite } from "@/data/sites";
import { useDashboardSettings } from "@/hooks/use-dashboard-settings";
import {
  useDashboardLayout,
  PRESET_LABELS,
  type PanelId,
  type LayoutPreset,
} from "@/hooks/use-dashboard-layout";
import { toast } from "sonner";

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
  const [mapMode, setMapMode] = useState<"dark" | "light">("dark");
  const [mapInteractive, setMapInteractive] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const { settings } = useDashboardSettings();
  const { reset: resetLayout, applyPreset } = useDashboardLayout();
  const newsLoading = useFakeLoad(1100);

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

  const panels = useMemo(() => {
    const list: { id: PanelId; render: () => React.ReactNode }[] = [];
    if (settings.showCommodityCard) list.push({ id: "commodity", render: () => <FloatingCommodityCard /> });
    if (settings.showProductionCard) list.push({ id: "production", render: () => <FloatingProductionCard /> });
    if (selected) list.push({ id: "site", render: () => <SiteDetailPanel site={selected} onClose={() => setSelected(null)} /> });
    if (settings.showStatusPanels) {
      list.push({ id: "status", render: () => <StatusOverviewPanel /> });
      list.push({ id: "shipments", render: () => <ShipmentsPanel /> });
      list.push({ id: "market", render: () => <MarketHealthPanel /> });
      list.push({ id: "alerts", render: () => <AlertsPanel /> });
    }
    return list;
  }, [settings.showCommodityCard, settings.showProductionCard, settings.showStatusPanels, selected]);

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

        <main className="relative flex-1 overflow-hidden">
          {/* Map as page background (client-only to avoid SSR `window` errors from Leaflet) */}
          {mounted && (
            <Suspense fallback={<div className="absolute inset-0 bg-background" />}>
              <MapBackground
                selectedId={selected?.id ?? null}
                onSelect={setSelected}
                activeCommodities={active}
                variant={mapMode}
                showVignette={settings.showVignette}
                interactive={mapInteractive}
              />
            </Suspense>
          )}

          {/* Floating top toolbar */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-4">
            <div className="pointer-events-auto flex items-center gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button size="sm" variant="outline" className="h-8 gap-1.5 border-border bg-background/70 backdrop-blur">
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Commodities
                    <span className="ml-1 rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                      {active.size}/{COMMODITIES.length}
                    </span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-64 p-2">
                  <div className="mb-2 flex items-center justify-between px-1.5">
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Filter by commodity</div>
                    <div className="flex gap-1">
                      <button onClick={() => setAllCommodities(true)} className="text-[10px] text-primary hover:underline">All</button>
                      <span className="text-muted-foreground">·</span>
                      <button onClick={() => setAllCommodities(false)} className="text-[10px] text-muted-foreground hover:text-foreground">None</button>
                    </div>
                  </div>
                  <div className="max-h-72 space-y-0.5 overflow-y-auto">
                    {COMMODITIES.map((c) => {
                      const checked = active.has(c);
                      return (
                        <label key={c} className="flex cursor-pointer items-center justify-between gap-2 rounded-md px-1.5 py-1.5 text-xs hover:bg-secondary/70">
                          <span className="flex items-center gap-2">
                            <Checkbox checked={checked} onCheckedChange={() => toggleCommodity(c)} />
                            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: COMMODITY_COLORS[c] }} />
                            {c}
                          </span>
                          {checked && <Check className="h-3 w-3 text-primary" />}
                        </label>
                      );
                    })}
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" variant="outline" className="h-8 gap-1.5 border-border bg-background/70 backdrop-blur" title="Layout presets">
                    <LayoutGrid className="h-3.5 w-3.5" />
                    Layout
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel className="text-[10px] uppercase tracking-widest text-muted-foreground">
                    Presets
                  </DropdownMenuLabel>
                  {(Object.keys(PRESET_LABELS) as LayoutPreset[]).map((p) => (
                    <DropdownMenuItem
                      key={p}
                      onSelect={() => {
                        applyPreset(p);
                        toast.success(`Applied ${PRESET_LABELS[p]} layout`);
                      }}
                    >
                      {PRESET_LABELS[p]}
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => { resetLayout(); toast.success("Layout reset"); }}>
                    <RotateCcw className="mr-2 h-3.5 w-3.5" /> Reset layout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                size="sm"
                variant={mapInteractive ? "default" : "outline"}
                onClick={() => setMapInteractive((v) => !v)}
                className="h-8 gap-1.5 border-border bg-background/70 backdrop-blur"
                title={mapInteractive ? "Disable map interaction" : "Enable map interaction"}
              >
                {mapInteractive ? <Hand className="h-3.5 w-3.5" /> : <MousePointerClick className="h-3.5 w-3.5" />}
                {mapInteractive ? "Interactive" : "Locked"}
              </Button>

              <Button
                size="sm"
                variant="outline"
                onClick={() => setMapMode((m) => (m === "dark" ? "light" : "dark"))}
                className="h-8 gap-1.5 border-border bg-background/70 backdrop-blur"
                title={`Switch to ${mapMode === "dark" ? "light" : "dark"} map`}
              >
                {mapMode === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                {mapMode === "dark" ? "Light" : "Dark"}
              </Button>

              <Button
                size="sm"
                variant="outline"
                onClick={() => setFullscreen((v) => !v)}
                className="h-8 gap-1.5 border-border bg-background/70 backdrop-blur"
                title={fullscreen ? "Show panels" : "Hide panels for map fullscreen"}
              >
                {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                {fullscreen ? "Show panels" : "Fullscreen"}
              </Button>
            </div>
          </div>

          {/* Draggable / resizable grid overlay */}
          <div
            className={`absolute inset-0 z-10 overflow-y-auto overflow-x-hidden px-4 pb-4 pt-16 transition-all duration-500 ease-out ${
              fullscreen
                ? "pointer-events-none -translate-y-4 scale-95 opacity-0"
                : "pointer-events-none translate-y-0 scale-100 opacity-100"
            }`}
            aria-hidden={fullscreen}
          >
            <div className="pointer-events-none min-h-full w-full">
              <DashboardGrid panels={panels} disabled={fullscreen} />
            </div>
          </div>

          {newsOpen && (
            <>
              <div className="absolute inset-0 z-30 bg-black/30 backdrop-blur-[2px]" onClick={() => setNewsOpen(false)} />
              <aside className="absolute right-3 top-3 bottom-3 z-40 w-[380px] max-w-[92vw] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
                {newsLoading ? <NewsSkeleton /> : <NewsRail onUpgrade={() => setUpgradeOpen(true)} onClose={() => setNewsOpen(false)} />}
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
