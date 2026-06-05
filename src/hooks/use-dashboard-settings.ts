import { useEffect, useState, useCallback } from "react";

const KEY = "afrimin.dash.settings";

export type MapStyle = "dark" | "satellite" | "terrain";
export type Density = "comfortable" | "compact";

export type DashboardSettings = {
  showCommodityCard: boolean;
  showProductionCard: boolean;
  showStatusPanels: boolean;
  showVignette: boolean;
  showKpis: boolean;
  autoRefresh: boolean;
  refreshSeconds: number;
  mapStyle: MapStyle;
  density: Density;
  units: "metric" | "imperial";
  currency: "USD" | "EUR" | "ZAR" | "GHS";
  rowHeight: number;
  snapToGrid: boolean;
  verticalGravity: boolean;
};

export const DEFAULTS: DashboardSettings = {
  showCommodityCard: true,
  showProductionCard: true,
  showStatusPanels: true,
  showVignette: true,
  showKpis: true,
  autoRefresh: true,
  refreshSeconds: 30,
  mapStyle: "dark",
  density: "comfortable",
  units: "metric",
  currency: "USD",
  rowHeight: 36,
  snapToGrid: true,
  verticalGravity: false,
};

function read(): DashboardSettings {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULTS, ...(JSON.parse(raw) as Partial<DashboardSettings>) } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

function write(s: DashboardSettings) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(s));
  window.dispatchEvent(new Event("afrimin.dash.settings.change"));
}

export function useDashboardSettings() {
  const [settings, setSettings] = useState<DashboardSettings>(() => read());

  useEffect(() => {
    const sync = () => setSettings(read());
    window.addEventListener("afrimin.dash.settings.change", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("afrimin.dash.settings.change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const update = useCallback(<K extends keyof DashboardSettings>(k: K, v: DashboardSettings[K]) => {
    const next = { ...read(), [k]: v };
    write(next);
  }, []);

  const reset = useCallback(() => write(DEFAULTS), []);

  return { settings, update, reset };
}
