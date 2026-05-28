import { useCallback, useEffect, useState } from "react";
import type { LayoutItem, Layout } from "react-grid-layout";

const KEY = "afrimin.dash.grid.v1";

export type PanelId =
  | "commodity"
  | "production"
  | "status"
  | "shipments"
  | "market"
  | "alerts"
  | "site";

export type LayoutPreset = "default" | "map-focus" | "news-focus" | "analytics-focus";

export const DEFAULT_LAYOUT: LayoutItem[] = [
  { i: "commodity", x: 0, y: 0, w: 3, h: 5, minW: 2, minH: 4 },
  { i: "production", x: 9, y: 0, w: 3, h: 5, minW: 2, minH: 4 },
  { i: "site", x: 8, y: 5, w: 4, h: 11, minW: 3, minH: 6 },
  { i: "status", x: 0, y: 16, w: 3, h: 6, minW: 2, minH: 4 },
  { i: "shipments", x: 3, y: 16, w: 5, h: 6, minW: 3, minH: 4 },
  { i: "market", x: 8, y: 16, w: 2, h: 6, minW: 2, minH: 4 },
  { i: "alerts", x: 10, y: 16, w: 2, h: 6, minW: 2, minH: 4 },
];

// Minimal panels — clear the canvas for the map
export const MAP_FOCUS_LAYOUT: LayoutItem[] = [
  { i: "commodity", x: 0, y: 0, w: 3, h: 4, minW: 2, minH: 4 },
  { i: "production", x: 9, y: 0, w: 3, h: 4, minW: 2, minH: 4 },
  { i: "site", x: 9, y: 4, w: 3, h: 10, minW: 3, minH: 6 },
  { i: "status", x: 0, y: 22, w: 3, h: 5, minW: 2, minH: 4 },
  { i: "shipments", x: 3, y: 22, w: 5, h: 5, minW: 3, minH: 4 },
  { i: "market", x: 8, y: 22, w: 2, h: 5, minW: 2, minH: 4 },
  { i: "alerts", x: 10, y: 22, w: 2, h: 5, minW: 2, minH: 4 },
];

// Smaller floating panels, leaves a clear right side for the news rail
export const NEWS_FOCUS_LAYOUT: LayoutItem[] = [
  { i: "commodity", x: 0, y: 0, w: 3, h: 5, minW: 2, minH: 4 },
  { i: "production", x: 0, y: 5, w: 3, h: 5, minW: 2, minH: 4 },
  { i: "site", x: 0, y: 10, w: 4, h: 10, minW: 3, minH: 6 },
  { i: "status", x: 0, y: 20, w: 2, h: 6, minW: 2, minH: 4 },
  { i: "shipments", x: 2, y: 20, w: 3, h: 6, minW: 3, minH: 4 },
  { i: "market", x: 0, y: 26, w: 2, h: 5, minW: 2, minH: 4 },
  { i: "alerts", x: 2, y: 26, w: 3, h: 5, minW: 2, minH: 4 },
];

// Big status/shipments/alerts panels front and center
export const ANALYTICS_FOCUS_LAYOUT: LayoutItem[] = [
  { i: "commodity", x: 0, y: 0, w: 4, h: 6, minW: 2, minH: 4 },
  { i: "production", x: 8, y: 0, w: 4, h: 6, minW: 2, minH: 4 },
  { i: "status", x: 0, y: 6, w: 4, h: 8, minW: 2, minH: 4 },
  { i: "shipments", x: 4, y: 6, w: 4, h: 8, minW: 3, minH: 4 },
  { i: "market", x: 8, y: 6, w: 4, h: 4, minW: 2, minH: 4 },
  { i: "alerts", x: 8, y: 10, w: 4, h: 4, minW: 2, minH: 4 },
  { i: "site", x: 0, y: 14, w: 12, h: 8, minW: 3, minH: 6 },
];

export const PRESETS: Record<LayoutPreset, LayoutItem[]> = {
  default: DEFAULT_LAYOUT,
  "map-focus": MAP_FOCUS_LAYOUT,
  "news-focus": NEWS_FOCUS_LAYOUT,
  "analytics-focus": ANALYTICS_FOCUS_LAYOUT,
};

export const PRESET_LABELS: Record<LayoutPreset, string> = {
  default: "Default",
  "map-focus": "Map Focus",
  "news-focus": "News Focus",
  "analytics-focus": "Analytics Focus",
};

export const COLS = 12;
export const ROW_HEIGHT = 36;

function read(): LayoutItem[] {
  if (typeof window === "undefined") return DEFAULT_LAYOUT;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_LAYOUT;
    const parsed = JSON.parse(raw) as LayoutItem[];
    const known = new Map(parsed.map((l) => [l.i, l]));
    return DEFAULT_LAYOUT.map((d) => known.get(d.i) ?? d);
  } catch {
    return DEFAULT_LAYOUT;
  }
}

export function useDashboardLayout() {
  const [layout, setLayout] = useState<LayoutItem[]>(() => read());

  useEffect(() => {
    const sync = () => setLayout(read());
    window.addEventListener("afrimin.dash.grid.change", sync);
    return () => window.removeEventListener("afrimin.dash.grid.change", sync);
  }, []);

  const save = useCallback((next: Layout) => {
    const copy = next.map((l) => ({ ...l }));
    setLayout(copy);
    try {
      localStorage.setItem(KEY, JSON.stringify(copy));
    } catch {
      /* ignore */
    }
  }, []);

  const reset = useCallback(() => {
    setLayout(DEFAULT_LAYOUT);
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event("afrimin.dash.grid.change"));
  }, []);

  const applyPreset = useCallback((preset: LayoutPreset) => {
    const next = PRESETS[preset].map((l) => ({ ...l }));
    setLayout(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event("afrimin.dash.grid.change"));
  }, []);

  return { layout, save, reset, applyPreset };
}
