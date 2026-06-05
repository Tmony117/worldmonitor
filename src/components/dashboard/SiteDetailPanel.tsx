import { useState } from "react";
import {
  X,
  TrendingUp,
  TrendingDown,
  MapPin,
  Building2,
  FileBarChart,
  Download,
  Anchor,
  Ship,
  Globe,
  Clock,
  ShieldAlert,
  Zap,
  Activity,
} from "lucide-react";
import type { MineralSite } from "@/data/sites";
import { COMMODITY_COLORS } from "@/data/commodities";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { SelectedItem } from "@/components/dashboard/MapBackground";

export function SiteDetailPanel({
  item,
  onClose,
}: {
  item: SelectedItem;
  onClose: () => void;
}) {
  const [selectedPrompt, setSelectedPrompt] = useState<string | null>(null);
  const [promptLoading, setPromptLoading] = useState(false);

  const handlePromptClick = (prompt: string) => {
    setPromptLoading(true);
    setSelectedPrompt(prompt);
    setTimeout(() => {
      setPromptLoading(false);
    }, 1200);
  };

  // ----------------------------------------------------
  // VIEW MODE 1: SITE DETAIL
  // ----------------------------------------------------
  if (item.type === "site") {
    const site = item.data;
    const first = site.priceTrend[0];
    const last = site.priceTrend[site.priceTrend.length - 1];
    const delta = ((last - first) / first) * 100;
    const up = delta >= 0;
    const color = COMMODITY_COLORS[site.commodity];

    // Scenario sliders
    const [capacity, setCapacity] = useState([78]);
    const [gradeMin, setGradeMin] = useState([35]);
    const [esg, setEsg] = useState([62]);
    const [royalty, setRoyalty] = useState([8]);

    // Derived "modeled output"
    const npv = Math.round(
      (capacity[0] / 100) * (1 + (gradeMin[0] - 30) / 200) * (1 - royalty[0] / 100) * 1240,
    );

    return (
      <div className="pointer-events-auto flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-2xl">
        {/* Header */}
        <div className="relative shrink-0 border-b border-border/60 p-4">
          <div
            className="absolute inset-x-0 top-0 h-[3px]"
            style={{ background: color, boxShadow: `0 0 14px ${color}` }}
          />
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                <MapPin className="h-3 w-3" /> {site.country}
                <span className="text-foreground/40">·</span>
                <span style={{ color }}>{site.commodity}</span>
              </div>
              <div className="mt-1 font-display text-xl font-semibold leading-tight truncate">
                {site.name}
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Building2 className="h-3 w-3" /> {site.operator}
              </div>
            </div>
            <button
              onClick={onClose}
              className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StatusBadge status={site.status} />
            <Badge variant="outline" className="border-border text-[10px] font-mono text-muted-foreground">
              {site.lat.toFixed(2)}, {site.lng.toFixed(2)}
            </Badge>
          </div>
        </div>

        {/* Scroll body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* KPI grid */}
          <div className="grid grid-cols-3 gap-2">
            <KpiBox label="Reserves" value={site.reservesT} />
            <KpiBox label="Grade" value={site.grade} />
            <KpiBox
              label="14d Δ"
              value={`${up ? "+" : ""}${delta.toFixed(1)}%`}
              valueClass={up ? "text-primary" : "text-destructive"}
              icon={
                up ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )
              }
            />
          </div>

          {/* Price chart */}
          <Section title="Spot price · 14d" right={<span className="font-mono text-[11px] text-muted-foreground">${last}</span>}>
            <Sparkline data={site.priceTrend} up={up} color={color} />
          </Section>

          {/* Scenario sliders */}
          <Section title="Scenario model" right={<span className="text-[10px] uppercase tracking-widest text-accent">Live</span>}>
            <SliderRow
              label="Production capacity"
              value={capacity[0]}
              unit="%"
              onChange={setCapacity}
              min={0}
              max={100}
              color={color}
            />
            <SliderRow
              label="Min. grade threshold"
              value={gradeMin[0]}
              unit="%"
              onChange={setGradeMin}
              min={10}
              max={80}
            />
            <SliderRow
              label="ESG score floor"
              value={esg[0]}
              unit=""
              onChange={setEsg}
              min={0}
              max={100}
            />
            <SliderRow
              label="Royalty rate"
              value={royalty[0]}
              unit="%"
              onChange={setRoyalty}
              min={0}
              max={25}
              step={0.5}
            />

            <div className="mt-3 rounded-lg border border-border/60 bg-secondary/40 p-3">
              <div className="flex items-center justify-between">
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                  Modeled NPV (10y)
                </div>
                <span className="font-mono text-[10px] text-primary">
                  {capacity[0]}% · {royalty[0]}%
                </span>
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="font-display text-2xl font-semibold tabular">
                  ${npv}
                </span>
                <span className="text-xs text-muted-foreground">M USD</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-background">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.min(100, (npv / 1500) * 100)}%`,
                    background: `linear-gradient(90deg, ${color}, var(--accent))`,
                  }}
                />
              </div>
            </div>
          </Section>

          {/* Risk & ops */}
          <Section title="Operational signals">
            <SignalRow label="Permit status" value="Active" tone="primary" />
            <SignalRow label="Logistics" value="Stable" tone="primary" />
            <SignalRow label="Community sentiment" value="Mixed" tone="accent" />
            <SignalRow label="Power reliability" value="92%" tone="primary" />
          </Section>

          {/* 🗺️ ArcGIS & AIS Telemetry Briefs */}
          <Section title="AI Telemetry Briefing" right={<span className="text-[9px] bg-primary/10 text-primary border border-primary/20 px-1.5 py-0.5 rounded font-mono font-bold animate-pulse">Telemetry Live</span>}>
            <div className="rounded-xl border border-border/70 bg-primary/5 p-3 space-y-2.5 text-xs">
              <div className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0 mt-1.5 animate-ping" />
                <div>
                  <strong className="text-foreground">ArcGIS Spatial Overlay:</strong>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {site.country === "DRC" && "Inga hydro grid stable (74%). Lowland river basins are under active seasonal flood watch (High Climate Risk)."}
                    {site.country === "South Africa" && "Eskom Stage 4 Load Shedding active. Severe base load strain affecting mining logistics (-8% operational factor)."}
                    {site.country === "Zimbabwe" && "ZESA Kariba capacity critical (32%). Regional power grids facing extensive shortages."}
                    {site.country === "Guinea" && "Simandou railway construction corridor active. Moderate canopy clearing index (+2.8% deforestation risk)."}
                    {!["DRC", "South Africa", "Zimbabwe", "Guinea"].includes(site.country) && "Power grid base capacity nominal. Environmental canopy deforestation indexes stable."}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent shrink-0 mt-1.5 animate-pulse" />
                <div>
                  <strong className="text-foreground">AIS Cargo Corridors:</strong>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {site.commodity === "Copper" && "Durban port cargo congestion: Severe delays (average 12.5 days queue time). Bulker 'Bulk Kariba' delayed at berth."}
                    {site.commodity === "Cobalt" && "Lobito railway corridor capacity at peak efficiency. Transiting 'MV Lobito Star' ETA June 14."}
                    {site.commodity === "Iron Ore" && "Bulk carrier 'MV African Ore' transiting Morebaya maritime lane toward East Asia at 14.2 knots."}
                    {!["Copper", "Cobalt", "Iron Ore"].includes(site.commodity) && "Local maritime bulk corridors flowing at normal transit speeds. Port queue times standard."}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-foreground/60 shrink-0 mt-1.5" />
                <div>
                  <strong className="text-foreground">News & Video Brief Sentiment:</strong>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    Recent media posts show stable community sentiment (+6% positive sentiment shifts regarding local infrastructure investments).
                  </p>
                </div>
              </div>
            </div>
          </Section>

          {/* 💬 Quick AI Prompts */}
          <Section title="Quick AI Prompts">
            <div className="flex flex-col gap-1.5 mt-2">
              {[
                `Assess ${site.country} ${site.commodity} supply constraints`,
                `Query ArcGIS climate & deforestation risk for ${site.name}`,
                `Analyze AIS shipping routes out of ${site.country} ports`,
              ].map((p, idx) => (
                <button
                  key={idx}
                  disabled={promptLoading}
                  onClick={() => handlePromptClick(p)}
                  className={`text-left text-[10px] p-2 rounded-lg border text-muted-foreground hover:bg-secondary/40 hover:text-foreground transition-all flex items-center justify-between ${
                    selectedPrompt === p ? "border-primary bg-primary/5 text-foreground" : "border-border/60"
                  }`}
                >
                  <span>{p}</span>
                  <span className="text-primary font-bold">➔</span>
                </button>
              ))}
            </div>

            {selectedPrompt && (
              <div className="mt-3 rounded-lg border border-primary/20 bg-primary/5 p-3 relative text-[10px] leading-relaxed text-muted-foreground">
                <span className="absolute top-2 right-2 text-[8px] font-mono text-primary font-bold uppercase tracking-wider animate-pulse">AI Synthesis</span>
                {promptLoading ? (
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary animate-ping" />
                    Synthesizing local telemetry feeds...
                  </div>
                ) : (
                  <div className="space-y-1.5 animate-in fade-in duration-300">
                    <div className="font-semibold text-foreground">Query: "{selectedPrompt}"</div>
                    <p>
                      {selectedPrompt.includes("supply constraints") && `Telemetry synthesis indicates ${site.country} ${site.commodity} reserves of ${site.reservesT} face primary constraints in base power grid and shipping routes. Durban maritime shipping queues show severe congestion (+12 days), making early Lobito corridor booking highly recommended.`}
                      {selectedPrompt.includes("climate & deforestation") && `ArcGIS maps register elevated climate flood warning along localized drainage contours at ${site.name}. Forest canopy deforestation index shows forest clearing remains within stable margins (+1.4%).`}
                      {selectedPrompt.includes("AIS shipping") && `AIS vessel tracking logs show 3 cargo bulkers scheduled for loading. Durban Port congestion remains a significant logistical friction point. Lobito rail infrastructure bypasses standard port queues, achieving average transit delays of <2 days.`}
                    </p>
                  </div>
                )}
              </div>
            )}
          </Section>
        </div>

        {/* Footer actions */}
        <div className="shrink-0 border-t border-border/60 p-3">
          <div className="flex gap-2">
            <Button size="sm" className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90">
              <FileBarChart className="mr-1.5 h-3.5 w-3.5" /> Full report
            </Button>
            <Button size="sm" variant="outline" className="border-border">
              <Download className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // VIEW MODE 2: AIS TRADING ROUTE / VESSEL
  // ----------------------------------------------------
  if (item.type === "route") {
    const vessel = item.data;
    const color = vessel.routeName === "bulkKariba" ? "#ef4444" : vessel.routeName === "lobitoStar" ? "#10b981" : "#f59e0b";

    return (
      <div className="pointer-events-auto flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-2xl">
        {/* Header */}
        <div className="relative shrink-0 border-b border-border/60 p-4">
          <div
            className="absolute inset-x-0 top-0 h-[3px]"
            style={{ background: color, boxShadow: `0 0 14px ${color}` }}
          />
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                <Ship className="h-3.5 w-3.5 text-accent animate-pulse" /> AIS TRADING ROUTE
                <span className="text-foreground/40">·</span>
                <span style={{ color }}>{vessel.cargo}</span>
              </div>
              <div className="mt-1 font-display text-xl font-semibold leading-tight truncate">
                {vessel.name}
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Globe className="h-3 w-3 text-primary" /> {vessel.origin} → {vessel.dest}
              </div>
            </div>
            <button
              onClick={onClose}
              className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge className={`${vessel.status === "Port Congested" ? "bg-destructive/15 text-destructive border-destructive/30" : "bg-primary/15 text-primary border-primary/30"} border text-[10px] uppercase tracking-widest`}>
              {vessel.status}
            </Badge>
            <Badge variant="outline" className="border-border text-[10px] font-mono text-muted-foreground">
              Telemetry Active
            </Badge>
          </div>
        </div>

        {/* Scroll body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* KPI grid */}
          <div className="grid grid-cols-3 gap-2">
            <KpiBox label="Vessel Speed" value={vessel.speed} />
            <KpiBox label="Cargo Type" value={vessel.cargo} />
            <KpiBox label="Operational Risk" value={vessel.status === "Port Congested" ? "Critical" : "Nominal"} valueClass={vessel.status === "Port Congested" ? "text-destructive" : "text-primary"} />
          </div>

          {/* Route Info Section */}
          <Section title="Shipment Corridor">
            <div className="rounded-lg border border-border/40 bg-secondary/35 p-3 space-y-1.5 text-xs font-mono text-muted-foreground">
              <div>Vessel Flag: <span className="text-foreground">Liberia (LBR)</span></div>
              <div>Gross Tonnage: <span className="text-foreground">120,000 GT</span></div>
              <div>Current Latitude: <span className="text-foreground">{vessel.lat.toFixed(2)}°</span></div>
              <div>Current Longitude: <span className="text-foreground">{vessel.lng.toFixed(2)}°</span></div>
            </div>
          </Section>

          {/* AI Telemetry Brief */}
          <Section title="AI Telemetry Briefing" right={<span className="text-[9px] bg-primary/10 text-primary border border-primary/20 px-1.5 py-0.5 rounded font-mono font-bold animate-pulse">Telemetry Live</span>}>
            <div className="rounded-xl border border-border/70 bg-primary/5 p-3 space-y-2 text-xs">
              <div className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent shrink-0 mt-1.5 animate-pulse" />
                <div>
                  <strong className="text-foreground">Corridor Congestion Review:</strong>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {vessel.routeName === "bulkKariba" && "This vessel is stalled off Durban Port. Durban landward road queues extend 15km; average offshore anchorage delays are 12.5 days. Grid load shedding has impacted automated ship loaders, increasing cargo stand-by costs to +$12,000/day."}
                    {vessel.routeName === "lobitoStar" && "Transiting along the Angolan Lobito Corridor. This newly upgraded U.S./E.U.-backed railway bypasses Durban congestion completely, reducing bulk mineral transit times to Rotterdam/US East Coast by 8.5 days."}
                    {vessel.routeName === "africanOre" && "Shipment moving down around Cape of Good Hope, avoiding Suez Canal bottlenecks. Total fuel burn is optimized at 14.2 knots. Weather anomalies along South African coast are nominal."}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <ShieldAlert className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                <div>
                  <strong className="text-foreground">Geopolitical Transit Risk:</strong>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {vessel.routeName === "bulkKariba" && "High. Eskom grid strain and rail transit inefficiencies create recurring demurrage liabilities for this Copper portfolio."}
                    {vessel.routeName === "lobitoStar" && "Low. Security along the Benguela rail pipeline is high; local security agreements guarantee safe passage."}
                    {vessel.routeName === "africanOre" && "Moderate. Shipping lane experiences occasional piracy risk mitigation reroutes; armed guards onboard."}
                  </p>
                </div>
              </div>
            </div>
          </Section>

          {/* News Sentiment Feed */}
          <Section title="Logistical News Feeds">
            <div className="space-y-2">
              <div className="rounded-md border border-border/60 bg-secondary/40 p-2 text-xs">
                <div className="flex justify-between font-semibold">
                  <span>Durban Congestion Spike</span>
                  <span className="text-[9px] text-muted-foreground">3h ago</span>
                </div>
                <p className="text-[10px] text-muted-foreground mt-0.5">Vessel queues grow to 14 bulkers as Durban Port crane operations slow down due to mechanical load-shedding cycles.</p>
              </div>
              <div className="rounded-md border border-border/60 bg-secondary/40 p-2 text-xs">
                <div className="flex justify-between font-semibold">
                  <span>Lobito Corridor Expansion</span>
                  <span className="text-[9px] text-muted-foreground">1d ago</span>
                </div>
                <p className="text-[10px] text-muted-foreground mt-0.5">Financial consortium confirms $240M investment to expand Lobito rail capacity into DRC copper hubs.</p>
              </div>
            </div>
          </Section>

          {/* Quick AI Prompts */}
          <Section title="Quick AI Prompts">
            <div className="flex flex-col gap-1.5 mt-2">
              {[
                `Simulate rerouting costs for ${vessel.name}`,
                `Check ArcGIS grid stress at origin port ${vessel.origin}`,
                `Forecast Cape corridor delays for ${vessel.cargo}`,
              ].map((p, idx) => (
                <button
                  key={idx}
                  disabled={promptLoading}
                  onClick={() => handlePromptClick(p)}
                  className={`text-left text-[10px] p-2 rounded-lg border text-muted-foreground hover:bg-secondary/40 hover:text-foreground transition-all flex items-center justify-between ${
                    selectedPrompt === p ? "border-primary bg-primary/5 text-foreground" : "border-border/60"
                  }`}
                >
                  <span>{p}</span>
                  <span className="text-primary font-bold">➔</span>
                </button>
              ))}
            </div>

            {selectedPrompt && (
              <div className="mt-3 rounded-lg border border-primary/20 bg-primary/5 p-3 relative text-[10px] leading-relaxed text-muted-foreground">
                <span className="absolute top-2 right-2 text-[8px] font-mono text-primary font-bold uppercase tracking-wider animate-pulse">AI Synthesis</span>
                {promptLoading ? (
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary animate-ping" />
                    Calculating routing matrix variables...
                  </div>
                ) : (
                  <div className="space-y-1.5 animate-in fade-in duration-300">
                    <div className="font-semibold text-foreground">Query: "{selectedPrompt}"</div>
                    <p>
                      {selectedPrompt.includes("rerouting") && `AI analysis maps that rerouting ${vessel.name} via the Cape route adds 8.5 days to arrival times, consuming an additional 120 tonnes of marine fuel. However, staying anchored at Durban Port generates $12,500/day in demurrage fees, making early rerouting economically viable after day 5.`}
                      {selectedPrompt.includes("ArcGIS grid stress") && `ArcGIS Energy Grid overlay indicates ${vessel.origin} Port has suffered a 14% base load drop over the past 24 hours. Emergency power generators are currently running to support dock loaders.`}
                      {selectedPrompt.includes("Cape corridor") && `Long-term AIS maritime models show Cape corridor traffic has increased by 42% over the past quarter. No significant weather anomalies are forecast along the routing path for the next 72 hours.`}
                    </p>
                  </div>
                )}
              </div>
            )}
          </Section>
        </div>

        {/* Footer actions */}
        <div className="shrink-0 border-t border-border/60 p-3">
          <Button size="sm" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 flex items-center justify-center gap-1.5">
            <Activity className="h-3.5 w-3.5 animate-pulse" /> Load Live AIS Stream
          </Button>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // VIEW MODE 3: PORT OVERVIEW
  // ----------------------------------------------------
  if (item.type === "port") {
    const port = item.data;
    const isCongested = port.status.includes("Congestion");

    return (
      <div className="pointer-events-auto flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-2xl">
        {/* Header */}
        <div className="relative shrink-0 border-b border-border/60 p-4">
          <div
            className="absolute inset-x-0 top-0 h-[3px]"
            style={{ background: isCongested ? "#ef4444" : "#10b981", boxShadow: `0 0 14px ${isCongested ? "#ef4444" : "#10b981"}` }}
          />
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                <Anchor className="h-3.5 w-3.5 text-primary" /> MARITIME LOGISTICS HUB
                <span className="text-foreground/40">·</span>
                <span className="text-primary">{port.country}</span>
              </div>
              <div className="mt-1 font-display text-xl font-semibold leading-tight truncate">
                {port.name}
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="h-3 w-3 text-muted-foreground" /> Queue: {port.queue}
              </div>
            </div>
            <button
              onClick={onClose}
              className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge className={`${isCongested ? "bg-destructive/15 text-destructive border-destructive/30" : "bg-primary/15 text-primary border-primary/30"} border text-[10px] uppercase tracking-widest`}>
              {port.status}
            </Badge>
            <Badge variant="outline" className="border-border text-[10px] font-mono text-muted-foreground">
              Capacity: {port.capacity}
            </Badge>
          </div>
        </div>

        {/* Scroll body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* KPI grid */}
          <div className="grid grid-cols-3 gap-2">
            <KpiBox label="Queue Time" value={port.queue} />
            <KpiBox label="Anchorage Q" value={`${port.activeAnchorage} Ships`} />
            <KpiBox label="Handling Cap." value={port.capacity} />
          </div>

          {/* Port Capacity Usage Bar */}
          <Section title="Logistics Throughput Indicator">
            <div className="rounded-lg border border-border/60 bg-secondary/40 p-3">
              <div className="flex justify-between text-[10px] text-muted-foreground uppercase tracking-widest">
                <span>Port Berth Utilization</span>
                <span className="font-mono">{isCongested ? "88%" : "42%"}</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-background">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: isCongested ? "88%" : "42%",
                    background: isCongested ? "var(--destructive)" : "var(--primary)",
                  }}
                />
              </div>
            </div>
          </Section>

          {/* AI Telemetry Brief */}
          <Section title="AI Telemetry Briefing" right={<span className="text-[9px] bg-primary/10 text-primary border border-primary/20 px-1.5 py-0.5 rounded font-mono font-bold animate-pulse">Telemetry Live</span>}>
            <div className="rounded-xl border border-border/70 bg-primary/5 p-3 space-y-2.5 text-xs">
              <div className="flex items-start gap-2">
                <Zap className="h-4 w-4 text-destructive shrink-0 mt-0.5 animate-pulse" />
                <div>
                  <strong className="text-foreground">ArcGIS Power Grid Integration:</strong>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {port.name === "Durban Port" && "Severe grid strain detected. South African Stage 4 load shedding has forced automated electric cranes offline for 6 hours daily, reducing container loading throughput by 18%."}
                    {port.name === "Lobito Port" && "Inga hydro grid link running smoothly at 94% efficiency. Modular local port solar farm provides base load backup."}
                    {port.name === "Morebaya Port" && "Guinea local hydroelectric grid at 75%. Base power grid capacity is stable with zero structural crane delays."}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Globe className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <strong className="text-foreground">Landward Haulage Corridors:</strong>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {port.name === "Durban Port" && "Congested border corridors. Heavy truck delays at Kasumbalesa border (+48 hours) bottlenecking copper shipments."}
                    {port.name === "Lobito Port" && "Benguela rail corridor operating at 92% capacity. Freight train transit times from Kolwezi are stable at 3.5 days."}
                    {port.name === "Morebaya Port" && "Trans-Guinean railway track laying achieves 85% completion. Initial trial runs show logistics corridors flowing freely."}
                  </p>
                </div>
              </div>
            </div>
          </Section>

          {/* Quick AI Prompts */}
          <Section title="Quick AI Prompts">
            <div className="flex flex-col gap-1.5 mt-2">
              {[
                `Forecast ${port.name} crane recovery timeline`,
                `Compare customs clearings for ${port.name} vs others`,
                `Query ArcGIS conflict zones around ${port.name} hinterlands`,
              ].map((p, idx) => (
                <button
                  key={idx}
                  disabled={promptLoading}
                  onClick={() => handlePromptClick(p)}
                  className={`text-left text-[10px] p-2 rounded-lg border text-muted-foreground hover:bg-secondary/40 hover:text-foreground transition-all flex items-center justify-between ${
                    selectedPrompt === p ? "border-primary bg-primary/5 text-foreground" : "border-border/60"
                  }`}
                >
                  <span>{p}</span>
                  <span className="text-primary font-bold">➔</span>
                </button>
              ))}
            </div>

            {selectedPrompt && (
              <div className="mt-3 rounded-lg border border-primary/20 bg-primary/5 p-3 relative text-[10px] leading-relaxed text-muted-foreground">
                <span className="absolute top-2 right-2 text-[8px] font-mono text-primary font-bold uppercase tracking-wider animate-pulse">AI Synthesis</span>
                {promptLoading ? (
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary animate-ping" />
                    Querying ArcGIS power models...
                  </div>
                ) : (
                  <div className="space-y-1.5 animate-in fade-in duration-300">
                    <div className="font-semibold text-foreground">Query: "{selectedPrompt}"</div>
                    <p>
                      {selectedPrompt.includes("crane recovery") && `ArcGIS Energy Grid simulations estimate Durban Port load-shedding severity will decrease by June 5 as emergency coal generator reserves are mobilized. Crane berth utilization will recover to 92% capacity.`}
                      {selectedPrompt.includes("customs clearings") && `Telemetry logs indicate ${port.name} has an average customs processing duration of ${port.name === "Durban Port" ? "4.2 days (High administrative lag)" : "1.2 days (Fluid electronic customs clearance)"}.`}
                      {selectedPrompt.includes("conflict zones") && `ArcGIS Conflict & Security layer indicates hinterlands around ${port.name} are entirely peaceful (Green status). No active security alerts registered along haulage corridors.`}
                    </p>
                  </div>
                )}
              </div>
            )}
          </Section>
        </div>

        {/* Footer actions */}
        <div className="shrink-0 border-t border-border/60 p-3">
          <Button size="sm" variant="outline" className="w-full border-border flex items-center justify-center gap-1.5">
            <Download className="h-3.5 w-3.5" /> Export Port Logistics Data (CSV)
          </Button>
        </div>
      </div>
    );
  }

  return null;
}

// ----------------------------------------------------
// SHARED HELPER SUB-COMPONENTS
// ----------------------------------------------------
function StatusBadge({ status }: { status: MineralSite["status"] }) {
  const map: Record<MineralSite["status"], string> = {
    Producing: "bg-primary/15 text-primary border-primary/30",
    Development: "bg-accent/15 text-accent border-accent/30",
    Exploration: "bg-[oklch(0.7_0.13_30)]/15 text-[oklch(0.78_0.13_30)] border-[oklch(0.7_0.13_30)]/30",
    "Care & Maintenance": "bg-destructive/15 text-destructive border-destructive/30",
  };
  return (
    <Badge className={`${map[status]} border text-[10px] uppercase tracking-widest`}>
      {status}
    </Badge>
  );
}

function KpiBox({
  label,
  value,
  valueClass,
  icon,
}: {
  label: string;
  value: string;
  valueClass?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border/60 bg-secondary/40 p-2">
      <div className="text-[9px] uppercase tracking-widest text-muted-foreground leading-none">
        {label}
      </div>
      <div className={`mt-1 flex items-center gap-1 font-mono text-[11px] font-bold truncate tabular ${valueClass ?? ""}`}>
        {icon}
        {value}
      </div>
    </div>
  );
}

function Section({
  title,
  right,
  children,
}: {
  title: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-4 first:mt-0">
      <div className="mb-1.5 flex items-center justify-between">
        <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-foreground/80">
          {title}
        </div>
        {right}
      </div>
      {children}
    </div>
  );
}

function SliderRow({
  label,
  value,
  unit,
  onChange,
  min,
  max,
  step = 1,
  color,
}: {
  label: string;
  value: number;
  unit: string;
  onChange: (v: number[]) => void;
  min: number;
  max: number;
  step?: number;
  color?: string;
}) {
  return (
    <div className="mb-3 last:mb-0">
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono tabular" style={{ color: color ?? "var(--foreground)" }}>
          {value}
          {unit}
        </span>
      </div>
      <Slider
        value={[value]}
        onValueChange={onChange}
        min={min}
        max={max}
        step={step}
      />
    </div>
  );
}

function SignalRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "primary" | "accent" | "destructive";
}) {
  const map = {
    primary: "text-primary bg-primary/15",
    accent: "text-accent bg-accent/15",
    destructive: "text-destructive bg-destructive/15",
  } as const;
  return (
    <div className="flex items-center justify-between border-b border-border/40 py-1.5 text-xs last:border-b-0">
      <span className="text-muted-foreground">{label}</span>
      <span className={`rounded px-1.5 py-0.5 text-[10px] uppercase tracking-widest ${map[tone]}`}>
        {value}
      </span>
    </div>
  );
}

function Sparkline({ data, up, color }: { data: number[]; up: boolean; color: string }) {
  const w = 312;
  const h = 64;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * (h - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  const stroke = up ? color : "var(--destructive)";
  return (
    <svg width="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="block">
      <defs>
        <linearGradient id="sparkFill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.3" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline
        points={`0,${h} ${pts} ${w},${h}`}
        fill="url(#sparkFill)"
      />
      <polyline
        points={pts}
        fill="none"
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
