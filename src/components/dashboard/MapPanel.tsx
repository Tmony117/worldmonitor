import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import { SITES, type MineralSite } from "@/data/sites";
import { COMMODITIES, COMMODITY_COLORS, type Commodity } from "@/data/commodities";
import { Button } from "@/components/ui/button";
import { Crosshair } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  selectedId: string | null;
  onSelect: (s: MineralSite) => void;
  activeCommodities: Set<Commodity>;
  toggleCommodity: (c: Commodity) => void;
};

export function MapPanel({ selectedId, onSelect, activeCommodities, toggleCommodity }: Props) {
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

      {/* Top filters */}
      <div className="absolute left-4 top-4 right-4 z-10 flex items-start justify-between gap-3">
        <div className="flex max-w-[70%] flex-wrap gap-1.5">
          <div className="mr-1 flex items-center gap-1.5 rounded-md border border-border bg-background/80 px-2.5 py-1 text-[11px] uppercase tracking-widest text-muted-foreground backdrop-blur">
            <Crosshair className="h-3 w-3 text-primary" /> Mineral sites
          </div>
          {COMMODITIES.map((c) => {
            const active = activeCommodities.has(c);
            return (
              <button
                key={c}
                onClick={() => toggleCommodity(c)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur transition-colors",
                  active
                    ? "border-transparent bg-foreground/90 text-background"
                    : "border-border bg-background/60 text-muted-foreground hover:text-foreground",
                )}
                style={
                  active
                    ? { boxShadow: `inset 0 0 0 1px ${COMMODITY_COLORS[c]}` }
                    : undefined
                }
              >
                <span
                  className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle"
                  style={{ background: COMMODITY_COLORS[c] }}
                />
                {c}
              </button>
            );
          })}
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

      {/* Legend */}
      <div className="absolute bottom-4 left-4 z-10 rounded-md border border-border bg-background/80 px-3 py-2 text-[11px] backdrop-blur">
        <div className="mb-1.5 uppercase tracking-widest text-muted-foreground">Legend</div>
        <div className="flex flex-col gap-1">
          <Row color="rgba(255,255,255,.9)" label="Selected site (glow)" />
          <Row color="var(--primary)" label="Producing operations" />
          <Row color="var(--accent)" label="Development / restart" />
        </div>
      </div>
    </div>
  );
}

function Row({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2 text-foreground/80">
      <span className="h-2 w-2 rounded-full" style={{ background: color }} />
      {label}
    </div>
  );
}
