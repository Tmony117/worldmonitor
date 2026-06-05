import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap, Polyline, Circle, Marker } from "react-leaflet";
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

// AIS Shipping Corridors & Vessel Positions [Dummy Telemetry]
export const VESSEL_ROUTES = {
  africanOre: [
    [9.35, -13.7], // Morebaya Port (Guinea)
    [2.0, -10.0],
    [-10.0, -2.0],
    [-25.0, 8.0],  // Current position
    [-34.5, 18.5], // Cape of Good Hope
  ] as L.LatLngExpression[],
  bulkKariba: [
    [-29.85, 31.02], // Durban Port (RSA)
    [-34.0, 25.0],   // Current position (delayed)
    [-34.5, 18.5],
    [-20.0, 5.0],
    [0.0, -8.0],
  ] as L.LatLngExpression[],
  lobitoStar: [
    [-12.35, 13.53], // Lobito Port (Angola)
    [-8.0, 5.0],
    [5.0, -15.0],    // Current position
    [20.0, -35.0],
  ] as L.LatLngExpression[],
};

export const VESSELS = [
  { name: "MV African Ore", lat: -25.0, lng: 8.0, cargo: "Iron Ore", routeName: "africanOre", origin: "Morebaya", dest: "Qingdao", speed: "14.2 kn", status: "En Route" },
  { name: "Bulk Kariba", lat: -34.0, lng: 25.0, cargo: "Copper", routeName: "bulkKariba", origin: "Durban", dest: "Rotterdam", speed: "0.2 kn (Delayed)", status: "Port Congested" },
  { name: "MV Lobito Star", lat: 5.0, lng: -15.0, cargo: "Cobalt", routeName: "lobitoStar", origin: "Lobito", dest: "Baltimore", speed: "15.6 kn", status: "Transiting" },
];

export const PORTS = [
  { name: "Durban Port", country: "South Africa", queue: "12.5 days", status: "Severe Congestion", capacity: "4.8M TEUs", activeAnchorage: 14, lat: -29.85, lng: 31.02 },
  { name: "Lobito Port", country: "Angola", queue: "1.5 days", status: "Fluid", capacity: "1.2M TEUs", activeAnchorage: 2, lat: -12.35, lng: 13.53 },
  { name: "Morebaya Port", country: "Guinea", queue: "4.2 days", status: "Moderate Queue", capacity: "2.1M TEUs", activeAnchorage: 5, lat: 9.35, lng: -13.7 },
];

export type SelectedItem =
  | { type: "site"; data: MineralSite }
  | { type: "route"; data: typeof VESSELS[number] }
  | { type: "port"; data: typeof PORTS[number] };

type Props = {
  selectedId: string | null;
  onSelect: (item: SelectedItem) => void;
  activeCommodities: Set<Commodity>;
  variant: "dark" | "light" | "satellite";
  showVignette?: boolean;
  interactive?: boolean;
  showVessels?: boolean;
  showVesselRoutes?: boolean;
  gisLayers?: Set<string>;
};

// ⚓ Leaflet custom divIcon for Ports (Anchor)
const anchorIcon = L.divIcon({
  html: `
    <div class="relative flex items-center justify-center h-8 w-8 rounded-full bg-primary/25 border border-primary/60 shadow-[0_0_10px_rgba(16,185,129,0.5)]">
      <div class="h-2 w-2 rounded-full bg-primary animate-ping absolute"></div>
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="text-primary relative z-10">
        <circle cx="12" cy="5" r="3"></circle>
        <line x1="12" y1="8" x2="12" y2="22"></line>
        <path d="M5 12H2a10 10 0 0 0 20 0h-3"></path>
      </svg>
    </div>
  `,
  className: "",
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

// 🚢 Leaflet custom divIcon for Vessels (Ship)
const getShipIcon = (colorClass: string) => L.divIcon({
  html: `
    <div class="relative flex items-center justify-center h-8 w-8 rounded-full bg-card border border-border shadow-[0_0_10px_rgba(0,0,0,0.4)]">
      <div class="h-2 w-2 rounded-full ${colorClass} animate-ping absolute"></div>
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="text-foreground relative z-10">
        <path d="M2 21h20"></path>
        <path d="M19.3 14.8C21.1 13.5 22 11.7 22 10c0-3.9-3.1-7-7-7-2.1 0-4 1-5.3 2.6C8.4 4 6.5 3 4.4 3 2.1 3 0 4.9 0 7.2c0 2 1.3 3.7 3.1 4.5"></path>
        <path d="M14 10.5V18a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-7.5"></path>
        <path d="M10 20v-4"></path>
      </svg>
    </div>
  `,
  className: "",
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const TILES = {
  dark: {
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/">OSM</a> · &copy; <a href="https://carto.com/">CARTO</a>',
    subdomains: ["a", "b", "c", "d"],
  },
  light: {
    url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/">OSM</a> · &copy; <a href="https://carto.com/">CARTO</a>',
    subdomains: ["a", "b", "c", "d"],
  },
  satellite: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution:
      "Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community",
    subdomains: [] as string[],
  },
};

const MAX_BOUNDS = L.latLngBounds(L.latLng(-85, -210), L.latLng(85, 210));

function FlyToSelected({ site }: { site: MineralSite | null }) {
  const map = useMap();
  useEffect(() => {
    if (!site) return;
    map.flyTo([site.lat, site.lng], 5.2, { duration: 0.9 });
  }, [site, map]);
  return null;
}

function InvalidateMapSize({ variant, interactive }: { variant: string; interactive: boolean }) {
  const map = useMap();
  useEffect(() => {
    // Trigger size invalidation to force Leaflet to recalculate map container boundaries
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 150);
    return () => clearTimeout(timer);
  }, [map, variant, interactive]);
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
  showVessels = true,
  showVesselRoutes = true,
  gisLayers = new Set(["energy"]),
}: Props) {
  const selected = useMemo(() => SITES.find((s) => s.id === selectedId) ?? null, [selectedId]);
  const tile = TILES[variant];

  const visible = useMemo(
    () => SITES.filter((s) => activeCommodities.has(s.commodity)),
    [activeCommodities],
  );

  return (
    <div className="absolute inset-0 z-0">
      {/* 🚀 Dynamic CSS animations for AIS Ship paths and pulsing vessel nodes */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes leaflet-dash-flow {
          to {
            stroke-dashoffset: -20;
          }
        }
        .animated-vessel-route {
          animation: leaflet-dash-flow 3.5s linear infinite;
          stroke-dasharray: 6, 6;
        }
        @keyframes leaflet-pulse-glow {
          0% {
            r: 4px;
            opacity: 0.8;
          }
          50% {
            r: 8px;
            opacity: 0.4;
          }
          100% {
            r: 4px;
            opacity: 0.8;
          }
        }
        .animated-vessel-marker {
          animation: leaflet-pulse-glow 2s infinite ease-in-out;
        }
      `}} />

      <MapContainer
        center={[0, 20]}
        zoom={3}
        minZoom={2}
        maxZoom={18}
        maxBounds={MAX_BOUNDS}
        maxBoundsViscosity={1.0}
        worldCopyJump={false}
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
        <TileLayer key={variant} url={tile.url} attribution={tile.attribution} subdomains={tile.subdomains} />
        <SyncInteractivity interactive={interactive} />
        <InvalidateMapSize variant={variant} interactive={interactive} />
        <FlyToSelected site={selected} />

        {/* 🗺️ ArcGIS Spatial Overlay Layers */}
        {gisLayers?.has("energy") && (
          <>
            {/* Eskom South Africa Strain */}
            <Circle center={[-26.2, 28.0]} radius={350000} pathOptions={{ color: "#ef4444", fillColor: "#ef4444", fillOpacity: 0.15, weight: 1.5, dashArray: "3, 6" }}>
              <Popup><div className="text-xs font-semibold">ArcGIS Layer: Eskom Grid Deficit Zone</div><div className="text-[10px] text-muted-foreground">Severe power shortfalls. Stage 4 Load Shedding active.</div></Popup>
            </Circle>
            {/* ZESA Zimbabwe Strain */}
            <Circle center={[-16.5, 28.8]} radius={250000} pathOptions={{ color: "#f59e0b", fillColor: "#f59e0b", fillOpacity: 0.15, weight: 1.5, dashArray: "3, 6" }}>
              <Popup><div className="text-xs font-semibold">ArcGIS Layer: Kariba Hydro Reservoir Shortage</div><div className="text-[10px] text-muted-foreground">Water allocation deficits. ZESA output limited to 32%.</div></Popup>
            </Circle>
          </>
        )}

        {gisLayers?.has("deforestation") && (
          <>
            {/* Deforestation warning Guinea */}
            <Circle center={[9.1, -8.9]} radius={200000} pathOptions={{ color: "#10b981", fillColor: "#10b981", fillOpacity: 0.12, weight: 1.5 }}>
              <Popup><div className="text-xs font-semibold">ArcGIS Layer: Forest Canopy Change</div><div className="text-[10px] text-muted-foreground">Concession railway corridor clearing: +2.8% deforestation YTD.</div></Popup>
            </Circle>
            {/* Deforestation warning Bikita */}
            <Circle center={[-20.1, 31.6]} radius={150000} pathOptions={{ color: "#a855f7", fillColor: "#a855f7", fillOpacity: 0.12, weight: 1.5 }}>
              <Popup><div className="text-xs font-semibold">ArcGIS Layer: Lithium Concession land clearing</div><div className="text-[10px] text-muted-foreground">Local canopy clearing index: +1.4% forest loss.</div></Popup>
            </Circle>
          </>
        )}

        {gisLayers?.has("climate") && (
          <Circle center={[-10.8, 25.8]} radius={300000} pathOptions={{ color: "#3b82f6", fillColor: "#3b82f6", fillOpacity: 0.15, weight: 1.5, dashArray: "5, 5" }}>
            <Popup><div className="text-xs font-semibold">ArcGIS Layer: High Climate Flood Hazard</div><div className="text-[10px] text-muted-foreground">Lowland drainage warning active for Lualaba basin mining assets.</div></Popup>
          </Circle>
        )}

        {/* ⚓ Ports (Anchors) */}
        {PORTS.map((p, idx) => (
          <Marker
            key={idx}
            position={[p.lat, p.lng]}
            icon={anchorIcon}
            eventHandlers={{ click: () => onSelect({ type: "port", data: p }) }}
          >
            <Popup>
              <div style={{ minWidth: 140 }} className="p-1">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-primary animate-ping" />
                  {p.name}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">{p.country}</div>
                <div className="my-1 border-t border-border/60" />
                <div className="text-xs">Queue Time: <span className="font-mono text-primary font-bold">{p.queue}</span></div>
                <div className="text-xs">Status: <span className="text-[10px] uppercase font-mono font-bold text-accent">{p.status}</span></div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* 🚢 AIS Vessel Corridors (Animated dashed lines with click handlers) */}
        {showVesselRoutes && (
          <>
            <Polyline
              positions={VESSEL_ROUTES.africanOre}
              pathOptions={{ color: "#f59e0b", weight: 3.5, className: "animated-vessel-route cursor-pointer", opacity: 0.8 }}
              eventHandlers={{ click: () => onSelect({ type: "route", data: VESSELS[0] }) }}
            />
            <Polyline
              positions={VESSEL_ROUTES.bulkKariba}
              pathOptions={{ color: "#ef4444", weight: 3.5, className: "animated-vessel-route cursor-pointer", opacity: 0.8 }}
              eventHandlers={{ click: () => onSelect({ type: "route", data: VESSELS[1] }) }}
            />
            <Polyline
              positions={VESSEL_ROUTES.lobitoStar}
              pathOptions={{ color: "#10b981", weight: 3.5, className: "animated-vessel-route cursor-pointer", opacity: 0.8 }}
              eventHandlers={{ click: () => onSelect({ type: "route", data: VESSELS[2] }) }}
            />
          </>
        )}

        {/* 🚢 AIS Vessel Points (Custom ship markers) */}
        {showVessels && VESSELS.map((v, idx) => (
          <Marker
            key={idx}
            position={[v.lat, v.lng]}
            icon={getShipIcon(v.routeName === "bulkKariba" ? "bg-destructive" : v.routeName === "lobitoStar" ? "bg-primary" : "bg-accent")}
            eventHandlers={{ click: () => onSelect({ type: "route", data: v }) }}
          >
            <Popup>
              <div style={{ minWidth: 180 }} className="p-1">
                <div className="font-bold text-foreground flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-primary animate-ping" />
                  {v.name}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">{v.origin} → {v.dest}</div>
                <div className="my-1.5 border-t border-border/60" />
                <div className="text-xs font-semibold">Cargo: <span className="font-mono text-primary">{v.cargo}</span></div>
                <div className="text-xs">Speed: <span className="font-mono font-semibold">{v.speed}</span></div>
                <div className="text-xs font-semibold">Status: <span className="font-mono text-accent">{v.status}</span></div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Mineral Sites Markers */}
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
              eventHandlers={{ click: () => onSelect({ type: "site", data: s }) }}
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
