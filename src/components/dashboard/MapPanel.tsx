import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import { SITES, type MineralSite } from "@/data/sites";
import { COMMODITIES, COMMODITY_COLORS, type Commodity } from "@/data/commodities";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Crosshair, SlidersHorizontal, Check } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  selectedId: string | null;
  onSelect: (s: MineralSite) => void;
  activeCommodities: Set<Commodity>;
  toggleCommodity: (c: Commodity) => void;
  setAllCommodities?: (all: boolean) => void;
};

export function MapPanel({ selectedId, onSelect, activeCommodities, toggleCommodity, setAllCommodities }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<Record<string, maplibregl.Marker>>({});

  // Init map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
      center: [20, 0],
      zoom: 2.6,
      attributionControl: { compact: true },
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current = {};
    };
  }, []);

  // Sync markers with active filters & selection
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Remove all existing markers
    Object.values(markersRef.current).forEach((m) => m.remove());
    markersRef.current = {};

    SITES.filter((s) => activeCommodities.has(s.commodity)).forEach((site) => {
      const el = document.createElement("button");
      const isSelected = site.id === selectedId;
      const color = COMMODITY_COLORS[site.commodity];
      el.style.cssText = `
        width:${isSelected ? 18 : 12}px;
        height:${isSelected ? 18 : 12}px;
        border-radius:9999px;
        background:${color};
        border:2px solid rgba(255,255,255,${isSelected ? 0.9 : 0.6});
        box-shadow: 0 0 ${isSelected ? 14 : 6}px ${color};
        cursor:pointer;
        display:block;
      `;
      el.title = site.name;
      el.onclick = (e) => {
        e.stopPropagation();
        onSelect(site);
        map.flyTo({ center: [site.lng, site.lat], zoom: 5.2, duration: 900 });
      };

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([site.lng, site.lat])
        .setPopup(
          new maplibregl.Popup({ offset: 14, closeButton: false }).setHTML(
            `<div style="font-size:12px;line-height:1.4;min-width:160px">
               <div style="font-weight:600">${site.name}</div>
               <div style="opacity:.7">${site.country} · ${site.commodity}</div>
               <div style="opacity:.6;margin-top:4px">${site.operator}</div>
             </div>`,
          ),
        )
        .addTo(map);

      el.addEventListener("mouseenter", () => marker.togglePopup());
      el.addEventListener("mouseleave", () => marker.togglePopup());

      markersRef.current[site.id] = marker;
    });
  }, [activeCommodities, selectedId, onSelect]);

  const resetView = () => {
    mapRef.current?.flyTo({ center: [20, 0], zoom: 2.6, duration: 800 });
  };

  return (
    <div className="relative h-full w-full overflow-hidden rounded-lg border border-border bg-card">
      <div ref={containerRef} className="absolute inset-0" />

      {/* Top filter bar — compact, non-clustered */}
      <div className="absolute left-4 top-4 right-4 z-10 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-md border border-border bg-background/80 px-2.5 py-1 text-[11px] uppercase tracking-widest text-muted-foreground backdrop-blur">
            <Crosshair className="h-3 w-3 text-primary" /> Mineral sites
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <Button
                size="sm"
                variant="outline"
                className="h-8 gap-1.5 border-border bg-background/70 backdrop-blur"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Commodities
                <span className="ml-1 rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                  {activeCommodities.size}/{COMMODITIES.length}
                </span>
              </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-64 p-2">
              <div className="mb-2 flex items-center justify-between px-1.5">
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                  Filter by commodity
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => setAllCommodities?.(true)}
                    className="text-[10px] text-primary hover:underline"
                  >
                    All
                  </button>
                  <span className="text-muted-foreground">·</span>
                  <button
                    onClick={() => setAllCommodities?.(false)}
                    className="text-[10px] text-muted-foreground hover:text-foreground"
                  >
                    None
                  </button>
                </div>
              </div>
              <div className="max-h-72 space-y-0.5 overflow-y-auto">
                {COMMODITIES.map((c) => {
                  const checked = activeCommodities.has(c);
                  return (
                    <label
                      key={c}
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-md px-1.5 py-1.5 text-xs hover:bg-secondary/70"
                    >
                      <span className="flex items-center gap-2">
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => toggleCommodity(c)}
                        />
                        <span
                          className="h-2.5 w-2.5 rounded-sm"
                          style={{ background: COMMODITY_COLORS[c] }}
                        />
                        {c}
                      </span>
                      {checked && <Check className="h-3 w-3 text-primary" />}
                    </label>
                  );
                })}
              </div>
            </PopoverContent>
          </Popover>

          {/* Active chips — capped at 3, then +N */}
          <div className="hidden items-center gap-1 md:flex">
            {Array.from(activeCommodities)
              .slice(0, 3)
              .map((c) => (
                <button
                  key={c}
                  onClick={() => toggleCommodity(c)}
                  className="group flex items-center gap-1 rounded-full border border-border bg-background/70 px-2 py-0.5 text-[10px] backdrop-blur hover:border-destructive/40"
                  title={`Remove ${c}`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ background: COMMODITY_COLORS[c] }}
                  />
                  {c}
                </button>
              ))}
            {activeCommodities.size > 3 && (
              <span className="rounded-full border border-border bg-background/70 px-2 py-0.5 font-mono text-[10px] text-muted-foreground backdrop-blur">
                +{activeCommodities.size - 3}
              </span>
            )}
          </div>
        </div>

        <Button
          size="sm"
          variant="outline"
          onClick={resetView}
          className="h-8 border-border bg-background/70 backdrop-blur"
        >
          Reset view
        </Button>
      </div>
    </div>
  );
}
