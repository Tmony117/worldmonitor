import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useMemo, useState, useRef } from "react";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { Topbar } from "@/components/dashboard/Topbar";
const MapBackground = lazy(() =>
  import("@/components/dashboard/MapBackground").then((m) => ({ default: m.MapBackground })),
);
import type { SelectedItem } from "@/components/dashboard/MapBackground";
import { NewsRail } from "@/components/dashboard/NewsRail";
import { SiteDetailPanel } from "@/components/dashboard/SiteDetailPanel";
import { UpgradeDialog } from "@/components/dashboard/UpgradeDialog";
import { SettingsModal } from "@/components/dashboard/SettingsModal";
import { SettingsSheet } from "@/components/dashboard/SettingsSheet";
import { ShortcutsDialog } from "@/components/dashboard/ShortcutsDialog";
import { NewsCard } from "@/components/dashboard/NewsCard";
import {
  FloatingCommodityCard,
  FloatingProductionCard,
} from "@/components/dashboard/FloatingCards";
import {
  StatusOverviewPanel,
  ShipmentsPanel,
  MarketHealthPanel,
  AlertsPanel,
  ArcGISSpatialPanel,
  AISTelemetryPanel,
} from "@/components/dashboard/StatusPanels";
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";
import { NewsSkeleton } from "@/components/dashboard/skeletons";
import { DeepDiveModals, type DeepDiveModal } from "@/components/dashboard/DeepDiveModals";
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
  Layers,
} from "lucide-react";
import { COMMODITIES, COMMODITY_COLORS, type Commodity } from "@/data/commodities";
import type { MineralSite } from "@/data/sites";
import { type NewsArticle } from "@/data/news";
import { useDashboardSettings } from "@/hooks/use-dashboard-settings";
import { useTheme } from "@/hooks/use-theme";
import {
  useDashboardLayout,
  getNewsLayout,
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
  // Polymorphic map selection state
  const [selected, setSelected] = useState<SelectedItem | null>(null);
  const [active, setActive] = useState<Set<Commodity>>(() => new Set(COMMODITIES));
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [newsOpen, setNewsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [accountSettingsOpen, setAccountSettingsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [pinnedNews, setPinnedNews] = useState<{ article: NewsArticle; type: "brief" | "video" }[]>([]);
  const { theme } = useTheme();
  const [mapInteractive, setMapInteractive] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [activeModal, setActiveModal] = useState<DeepDiveModal>(null);
  const [mounted, setMounted] = useState(false);

  const [showVessels, setShowVessels] = useState(true);
  const [showVesselRoutes, setShowVesselRoutes] = useState(true);
  const [gisLayers, setGisLayers] = useState<Set<string>>(() => new Set(["energy"]));
  const [mapStyle, setMapStyle] = useState<"theme" | "satellite">("theme");
  useEffect(() => setMounted(true), []);

  const gridOverlayRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef(0);

  const handleMainWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    // If map is locked, forward all scroll wheel events to scroll the grid layout
    if (!mapInteractive && gridOverlayRef.current) {
      gridOverlayRef.current.scrollTop += e.deltaY;
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!mapInteractive) {
      touchStartY.current = e.touches[0].clientY;
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    // Scroll programmatically when touch dragging anywhere on a locked map background
    if (!mapInteractive && gridOverlayRef.current) {
      const deltaY = touchStartY.current - e.touches[0].clientY;
      gridOverlayRef.current.scrollTop += deltaY;
      touchStartY.current = e.touches[0].clientY;
    }
  };

  const { settings } = useDashboardSettings();
  const { layout, save, reset: resetLayout, applyPreset } = useDashboardLayout();
  const newsLoading = useFakeLoad(1100);

  // Build a Set of pinned article composite keys (type-id) for O(1) lookup in NewsRail
  const pinnedKeys = useMemo(() => new Set(pinnedNews.map((p) => `${p.type}-${p.article.id}`)), [pinnedNews]);

  const pinArticle = (article: NewsArticle, type: "brief" | "video") => {
    setPinnedNews((prev) => {
      const already = prev.some((p) => p.article.id === article.id && p.type === type);
      if (already) return prev.filter((p) => !(p.article.id === article.id && p.type === type));
      return [...prev, { article, type }];
    });
  };

  const unpinArticle = (articleId: string, type: "brief" | "video") => {
    setPinnedNews((prev) => prev.filter((p) => !(p.article.id === articleId && p.type === type)));
  };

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
    if (settings.showStatusPanels) {
      list.push({ id: "status", render: () => <StatusOverviewPanel /> });
      list.push({ id: "shipments", render: () => <ShipmentsPanel /> });
      list.push({ id: "market", render: () => <MarketHealthPanel /> });
      list.push({ id: "alerts", render: () => <AlertsPanel /> });
      list.push({ id: "gis", render: () => <ArcGISSpatialPanel /> });
      list.push({ id: "ais", render: () => <AISTelemetryPanel /> });
    }
    // Pinned news cards from Newsroom
    pinnedNews.forEach(({ article, type }) => {
      list.push({
        id: `news-${type}-${article.id}`,
        render: () => (
          <NewsCard
            article={article}
            type={type}
            onClose={() => unpinArticle(article.id, type)}
          />
        ),
      });
    });
    return list;
  }, [settings.showCommodityCard, settings.showProductionCard, settings.showStatusPanels, selected, pinnedNews]);

  // Inject default layout positions for newly-pinned news panels
  useEffect(() => {
    if (pinnedNews.length === 0) return;
    const missing = pinnedNews.filter(
      (p) => !layout.some((l) => l.i === `news-${p.type}-${p.article.id}`)
    );
    if (missing.length === 0) return;
    const extras = missing.map((p, i) =>
      getNewsLayout(`news-${p.type}-${p.article.id}`, layout.length + i)
    );
    save([...layout, ...extras]);
  }, [pinnedNews, layout, save]);

  return (
    <div className={`flex h-screen flex-col bg-background text-foreground ${!mapInteractive ? "map-locked" : ""}`}>
      <Topbar
        onUpgrade={() => setUpgradeOpen(true)}
        onToggleNews={() => setNewsOpen((v) => !v)}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenAccountSettings={() => setAccountSettingsOpen(true)}
        onOpenDeepDive={(m) => setActiveModal(m)}
      />

      <div className="flex flex-1 overflow-hidden">
        <AppSidebar
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenHelp={() => setHelpOpen(true)}
        />

        <main
          className="relative flex-1 overflow-hidden"
          onWheel={handleMainWheel}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
        >
          {/* Map as page background (client-only to avoid SSR `window` errors from Leaflet) */}
          {mounted && (
            <Suspense fallback={<div className="absolute inset-0 bg-background" />}>
              <MapBackground
                selectedId={selected?.type === "site" ? selected.data.id : null}
                onSelect={setSelected}
                activeCommodities={active}
                variant={mapStyle === "theme" ? theme : "satellite"}
                showVignette={settings.showVignette}
                interactive={mapInteractive}
                showVessels={showVessels}
                showVesselRoutes={showVesselRoutes}
                gisLayers={gisLayers}
              />
            </Suspense>
          )}

          {/* Floating bottom Dock Toolbar (centered like a Mac Dock) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-6 z-40 flex justify-center">
            <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-border/80 bg-card/65 px-4 py-2.5 shadow-2xl backdrop-blur-xl transition-all duration-300 hover:border-primary/45 hover:bg-card/75">
              
              {/* Telemetry Layers Popover */}
              <Popover>
                <PopoverTrigger asChild>
                  <Button size="sm" variant="outline" className="h-10 gap-1.5 rounded-xl border-border bg-background/40 hover:bg-background/80 hover:-translate-y-1 hover:scale-105 active:scale-95 transition-all duration-200" title="Configure map overlays">
                    <Layers className="h-4 w-4 text-primary animate-pulse" />
                    <span className="hidden sm:inline">Telemetry Layers</span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="center" side="top" sideOffset={12} className="w-64 p-2.5 bg-card/95 border border-border shadow-xl backdrop-blur">
                  <div className="mb-2 px-1 text-[10px] uppercase tracking-widest text-muted-foreground">Map Base Layer</div>
                  <div className="grid grid-cols-2 gap-1.5 mb-2.5">
                    <button
                      onClick={() => setMapStyle("theme")}
                      className={`px-2 py-1.5 text-xs rounded-md border font-medium transition-all ${
                        mapStyle === "theme"
                          ? "bg-primary/10 text-primary border-primary/30"
                          : "bg-secondary/40 text-muted-foreground border-transparent hover:bg-secondary"
                      }`}
                    >
                      Theme ({theme === "dark" ? "Dark" : "Light"})
                    </button>
                    <button
                      onClick={() => setMapStyle("satellite")}
                      className={`px-2 py-1.5 text-xs rounded-md border font-medium transition-all ${
                        mapStyle === "satellite"
                          ? "bg-primary/10 text-primary border-primary/30"
                          : "bg-secondary/40 text-muted-foreground border-transparent hover:bg-secondary"
                      }`}
                    >
                      Satellite
                    </button>
                  </div>
                  <div className="my-2 border-t border-border/50" />
                  <div className="mb-2 px-1 text-[10px] uppercase tracking-widest text-muted-foreground">AIS Maritime Trackers</div>
                  <div className="space-y-1">
                    <label className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 hover:bg-secondary/70 text-xs text-foreground">
                      <Checkbox checked={showVessels} onCheckedChange={(c) => setShowVessels(!!c)} />
                      Active Mineral Vessels
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 hover:bg-secondary/70 text-xs text-foreground">
                      <Checkbox checked={showVesselRoutes} onCheckedChange={(c) => setShowVesselRoutes(!!c)} />
                      AIS Ship Routing Routes
                    </label>
                  </div>
                  <div className="my-2 border-t border-border/50" />
                  <div className="mb-2 px-1 text-[10px] uppercase tracking-widest text-muted-foreground">ArcGIS Spatial Overlays</div>
                  <div className="space-y-1">
                    <label className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 hover:bg-secondary/70 text-xs text-foreground flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={gisLayers.has("energy")}
                          onCheckedChange={() => {
                            setGisLayers((prev) => {
                              const next = new Set(prev);
                              if (next.has("energy")) next.delete("energy");
                              else next.add("energy");
                              return next;
                            });
                          }}
                        />
                        Energy Grid Outages
                      </div>
                      <span className="text-[9px] text-destructive bg-destructive/15 px-1 py-0.5 rounded uppercase font-mono leading-none">Stage 4</span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 hover:bg-secondary/70 text-xs text-foreground flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={gisLayers.has("deforestation")}
                          onCheckedChange={() => {
                            setGisLayers((prev) => {
                              const next = new Set(prev);
                              if (next.has("deforestation")) next.delete("deforestation");
                              else next.add("deforestation");
                              return next;
                            });
                          }}
                        />
                        Deforestation Risk
                      </div>
                      <span className="text-[9px] text-accent bg-accent/15 px-1 py-0.5 rounded uppercase font-mono leading-none">Canopy</span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 hover:bg-secondary/70 text-xs text-foreground flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={gisLayers.has("climate")}
                          onCheckedChange={() => {
                            setGisLayers((prev) => {
                              const next = new Set(prev);
                              if (next.has("climate")) next.delete("climate");
                              else next.add("climate");
                              return next;
                            });
                          }}
                        />
                        Climate Flood Threat
                      </div>
                      <span className="text-[9px] text-primary bg-primary/15 px-1 py-0.5 rounded uppercase font-mono leading-none">Flood</span>
                    </label>
                  </div>
                </PopoverContent>
              </Popover>
              
              {/* Commodities Popover */}
              <Popover>
                <PopoverTrigger asChild>
                  <Button size="sm" variant="outline" className="h-10 gap-1.5 rounded-xl border-border bg-background/40 hover:bg-background/80 hover:-translate-y-1 hover:scale-105 active:scale-95 transition-all duration-200" title="Filter by commodity">
                    <SlidersHorizontal className="h-4 w-4 text-accent" />
                    <span className="hidden sm:inline">Commodities</span>
                    <span className="ml-1 rounded-lg bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                      {active.size}/{COMMODITIES.length}
                    </span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="center" side="top" sideOffset={12} className="w-64 p-2 bg-card/95 border border-border shadow-xl backdrop-blur">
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

              {/* Layout Presets Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" variant="outline" className="h-10 gap-1.5 rounded-xl border-border bg-background/40 hover:bg-background/80 hover:-translate-y-1 hover:scale-105 active:scale-95 transition-all duration-200" title="Layout presets">
                    <LayoutGrid className="h-4 w-4 text-primary" />
                    <span className="hidden sm:inline">Layout</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="center" side="top" sideOffset={12} className="w-48 bg-card/95 border border-border shadow-xl backdrop-blur">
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

              {/* Separator vertical line */}
              <div className="h-6 w-[1px] bg-border/60 mx-1" />

              {/* Interactive Locked Toggle */}
              <div className="flex flex-col items-center gap-0.5">
                <Button
                  size="sm"
                  variant={mapInteractive ? "default" : "outline"}
                  onClick={() => {
                    setMapInteractive((v) => !v);
                    toast.success(!mapInteractive ? "Map unlocked for panning." : "Map locked. Page scroll allowed.");
                  }}
                  className={`h-10 gap-1.5 rounded-xl border-border hover:-translate-y-1 hover:scale-105 active:scale-95 transition-all duration-200 ${
                    mapInteractive
                      ? "bg-primary text-primary-foreground hover:bg-primary/90"
                      : "bg-background/40 text-foreground hover:bg-background/70"
                  }`}
                  title={mapInteractive ? "Lock map navigation to scroll page easily" : "Unlock map navigation"}
                >
                  {mapInteractive ? <Hand className="h-4 w-4" /> : <MousePointerClick className="h-4 w-4" />}
                  <span className="hidden sm:inline">{mapInteractive ? "Interactive" : "Locked"}</span>
                </Button>
                <span className={`h-1 w-1 rounded-full bg-primary transition-all duration-300 shadow-[0_0_6px_var(--primary)] ${mapInteractive ? "scale-100 opacity-100" : "scale-0 opacity-0"}`} />
              </div>



              {/* Fullscreen Toggle */}
              <div className="flex flex-col items-center gap-0.5">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setFullscreen((v) => !v)}
                  className={`h-10 gap-1.5 rounded-xl border-border hover:-translate-y-1 hover:scale-105 active:scale-95 transition-all duration-200 ${
                    fullscreen ? "bg-accent/20 text-accent border-accent/40" : "bg-background/40"
                  }`}
                  title={fullscreen ? "Show dashboard panels" : "Hide panels for full map experience"}
                >
                  {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                  <span className="hidden sm:inline">{fullscreen ? "Show Panels" : "Fullscreen"}</span>
                </Button>
                <span className={`h-1 w-1 rounded-full bg-accent transition-all duration-300 shadow-[0_0_6px_var(--accent)] ${fullscreen ? "scale-100 opacity-100" : "scale-0 opacity-0"}`} />
              </div>

            </div>
          </div>

          {/* Draggable / resizable grid overlay */}
          <div
            className={`absolute inset-0 z-10 overflow-y-auto overflow-x-hidden px-4 pb-4 pt-16 transition-all duration-500 ease-out ${fullscreen
                ? "pointer-events-none -translate-y-4 scale-95 opacity-0"
                : "pointer-events-none translate-y-0 scale-100 opacity-100"
              }`}
            aria-hidden={fullscreen}
          >
            <div className="pointer-events-none min-h-full w-full">
              <DashboardGrid panels={panels} disabled={fullscreen} />
            </div>
          </div>

          {/* Right-side Floating Site Details Panel Overlay (Instant, visible, slide-in animation) */}
          {selected && (
            <aside className="absolute right-3 top-3 bottom-3 z-40 w-[380px] max-w-[92vw] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl animate-in slide-in-from-right duration-300">
              <SiteDetailPanel item={selected} onClose={() => setSelected(null)} />
            </aside>
          )}

          {newsOpen && (
            <>
              <div className="absolute inset-0 z-30 bg-black/30 backdrop-blur-[2px]" onClick={() => setNewsOpen(false)} />
              <aside className="absolute right-3 top-3 bottom-3 z-40 w-[380px] max-w-[92vw] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
                {newsLoading ? <NewsSkeleton /> : <NewsRail onUpgrade={() => setUpgradeOpen(true)} onClose={() => setNewsOpen(false)} onPinArticle={pinArticle} pinnedIds={pinnedKeys} />}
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
      <SettingsModal
        open={accountSettingsOpen}
        onOpenChange={setAccountSettingsOpen}
        activeCommodities={active}
        toggleCommodity={toggleCommodity}
        setAllCommodities={setAllCommodities}
        theme={theme}
        onOpenDashboardSettings={() => setSettingsOpen(true)}
      />
      <ShortcutsDialog open={helpOpen} onOpenChange={setHelpOpen} />
      <DeepDiveModals activeModal={activeModal} onClose={() => setActiveModal(null)} theme={theme} />
    </div>
  );
}
