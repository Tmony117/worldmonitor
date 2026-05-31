import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { SITES, type MineralSite } from "@/data/sites";
import { COMMODITY_COLORS, type Commodity } from "@/data/commodities";

// Fix default icon URL resolution under bundlers (only used as a fallback)
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: () => string })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

type Props = {
  selectedId: string | null;
  onSelect: (s: MineralSite) => void;
  activeCommodities: Set<Commodity>;
  variant: "dark" | "light";
  showVignette?: boolean;
  interactive?: boolean;
};

const TILES = {
  dark: {
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/">OSM</a> · &copy; <a href="https://carto.com/">CARTO</a>',
    subdomains: ["a", "b", "c", "d"],
  },
  light: {
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    subdomains: ["a", "b", "c"],
  },
};

function FlyToSelected({ site }: { site: MineralSite | null }) {
  const map = useMap();
  useEffect(() => {
    if (!site) return;
    map.flyTo([site.lat, site.lng], 5.2, { duration: 0.9 });
  }, [site, map]);
  return null;
}

function SyncInteractivity({ interactive }: { interactive: boolean }) {
  const map = useMap();

  useEffect(() => {
    const tap = (map as L.Map & {
      tap?: { enable: () => void; disable: () => void };
    }).tap;

    const interactions = [
      map.dragging,
      map.scrollWheelZoom,
      map.doubleClickZoom,
      map.touchZoom,
      map.boxZoom,
      map.keyboard,
      tap,
    ].filter(Boolean) as Array<{ enable: () => void; disable: () => void }>;

    interactions.forEach((interaction) => {
      if (interactive) interaction.enable();
      else interaction.disable();
    });

    const container = map.getContainer();
    container.style.cursor = interactive ? "grab" : "default";

    const onDragStart = () => {
      container.style.cursor = "grabbing";
    };

    const onDragEnd = () => {
      container.style.cursor = interactive ? "grab" : "default";
    };

    map.on("dragstart", onDragStart);
    map.on("dragend", onDragEnd);

    return () => {
      map.off("dragstart", onDragStart);
      map.off("dragend", onDragEnd);
    };
  }, [interactive, map]);

  return null;
}

export function MapBackground({
  selectedId,
  onSelect,
  activeCommodities,
  variant,
  showVignette = true,
  interactive = false,
}: Props) {
  const selected = useMemo(() => SITES.find((s) => s.id === selectedId) ?? null, [selectedId]);
  const tile = TILES[variant];

  const visible = useMemo(
    () => SITES.filter((s) => activeCommodities.has(s.commodity)),
    [activeCommodities],
  );

  return (
    <div className="absolute inset-0 z-0">
      <MapContainer
        center={[0, 20]}
        zoom={3}
        minZoom={2}
        worldCopyJump
        zoomControl={false}
        attributionControl
        scrollWheelZoom={interactive}
        dragging={interactive}
        doubleClickZoom={interactive}
        touchZoom={interactive}
        boxZoom={interactive}
        keyboard={interactive}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer url={tile.url} attribution={tile.attribution} subdomains={tile.subdomains} />
        <SyncInteractivity interactive={interactive} />
        <FlyToSelected site={selected} />
        {visible.map((s) => {
          const isSel = s.id === selectedId;
          const color = COMMODITY_COLORS[s.commodity];
          return (
            <CircleMarker
              key={s.id}
              center={[s.lat, s.lng]}
              radius={isSel ? 9 : 5}
              pathOptions={{
                color: "#ffffff",
                weight: isSel ? 2 : 1,
                opacity: isSel ? 0.95 : 0.6,
                fillColor: color,
                fillOpacity: 0.9,
              }}
              eventHandlers={{ click: () => onSelect(s) }}
            >
              <Popup>
                <div style={{ minWidth: 160 }}>
                  <div style={{ fontWeight: 600 }}>{s.name}</div>
                  <div style={{ opacity: 0.7, fontSize: 12 }}>
                    {s.country} · {s.commodity}
                  </div>
                  <div style={{ opacity: 0.6, marginTop: 4, fontSize: 12 }}>{s.operator}</div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
      {showVignette && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              variant === "dark"
                ? "radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.55) 100%)"
                : "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.25) 100%)",
          }}
        />
      )}
    </div>
  );
}
