import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { RotateCcw, Settings as SettingsIcon } from "lucide-react";
import { useDashboardSettings, type DashboardSettings } from "@/hooks/use-dashboard-settings";
import { COMMODITIES, COMMODITY_COLORS, type Commodity } from "@/data/commodities";
import { toast } from "sonner";

export function SettingsSheet({
  open,
  onOpenChange,
  activeCommodities,
  toggleCommodity,
  setAllCommodities,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  activeCommodities?: Set<Commodity>;
  toggleCommodity?: (c: Commodity) => void;
  setAllCommodities?: (all: boolean) => void;
}) {
  const { settings, update, reset } = useDashboardSettings();

  const Toggle = ({
    k,
    label,
    hint,
  }: {
    k: keyof DashboardSettings;
    label: string;
    hint?: string;
  }) => (
    <div className="flex items-start justify-between gap-4 rounded-md border border-border/60 bg-card/40 p-3">
      <div className="space-y-0.5">
        <Label htmlFor={k} className="text-sm">
          {label}
        </Label>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      <Switch
        id={k}
        checked={settings[k] as boolean}
        onCheckedChange={(v) => update(k, v as never)}
      />
    </div>
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2 font-display">
            <SettingsIcon className="h-4 w-4 text-primary" /> Dashboard settings
          </SheetTitle>
          <SheetDescription>
            Tailor what shows on your workspace. Saved to this browser.
          </SheetDescription>
        </SheetHeader>

        <Tabs defaultValue="layout" className="mt-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="layout">Layout</TabsTrigger>
            <TabsTrigger value="filters">Filters</TabsTrigger>
            <TabsTrigger value="map">Map</TabsTrigger>
            <TabsTrigger value="prefs">Prefs</TabsTrigger>
          </TabsList>

          <TabsContent value="layout" className="mt-4 space-y-2">
            <Toggle k="showKpis" label="KPI chips" hint="Topbar live metrics" />
            <Toggle k="showCommodityCard" label="Commodity card" hint="Top-left floating panel" />
            <Toggle k="showProductionCard" label="Production card" hint="Top-right floating panel" />
            <Toggle k="showStatusPanels" label="Status panels" hint="Bottom row over the map" />
            <Toggle k="showVignette" label="Map vignette" hint="Subtle radial fade for legibility" />
          </TabsContent>

          <TabsContent value="filters" className="mt-4 space-y-3">
            <div className="rounded-md border border-border/60 bg-card/40 p-3">
              <div className="mb-2 flex items-center justify-between">
                <div>
                  <Label className="text-sm">Commodity filter</Label>
                  <p className="text-xs text-muted-foreground">Controls map markers.</p>
                </div>
                <div className="flex gap-2 text-xs">
                  <button onClick={() => setAllCommodities?.(true)} className="text-primary hover:underline">All</button>
                  <span className="text-muted-foreground">·</span>
                  <button onClick={() => setAllCommodities?.(false)} className="text-muted-foreground hover:text-foreground">None</button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1">
                {COMMODITIES.map((c) => {
                  const checked = activeCommodities?.has(c) ?? false;
                  return (
                    <label key={c} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-xs hover:bg-secondary/60">
                      <Checkbox checked={checked} onCheckedChange={() => toggleCommodity?.(c)} />
                      <span className="h-2.5 w-2.5 rounded-sm" style={{ background: COMMODITY_COLORS[c] }} />
                      <span>{c}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="map" className="mt-4 space-y-3">
            <div className="space-y-2 rounded-md border border-border/60 bg-card/40 p-3">
              <Label className="text-sm">Map style</Label>
              <Select
                value={settings.mapStyle}
                onValueChange={(v) => update("mapStyle", v as DashboardSettings["mapStyle"])}
              >
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dark">Dark (default)</SelectItem>
                  <SelectItem value="satellite">Satellite</SelectItem>
                  <SelectItem value="terrain">Terrain</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Style preference is applied next time the map reloads.
              </p>
            </div>

            <Toggle k="autoRefresh" label="Auto-refresh data" hint="Periodically re-pull mocked streams" />

            <div className="space-y-2 rounded-md border border-border/60 bg-card/40 p-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm">Refresh interval</Label>
                <span className="font-mono text-xs text-muted-foreground">
                  {settings.refreshSeconds}s
                </span>
              </div>
              <Slider
                disabled={!settings.autoRefresh}
                min={10}
                max={120}
                step={5}
                value={[settings.refreshSeconds]}
                onValueChange={([v]) => update("refreshSeconds", v)}
              />
            </div>
          </TabsContent>

          <TabsContent value="prefs" className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2 rounded-md border border-border/60 bg-card/40 p-3">
                <Label className="text-sm">Density</Label>
                <Select
                  value={settings.density}
                  onValueChange={(v) => update("density", v as DashboardSettings["density"])}
                >
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="comfortable">Comfortable</SelectItem>
                    <SelectItem value="compact">Compact</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 rounded-md border border-border/60 bg-card/40 p-3">
                <Label className="text-sm">Units</Label>
                <Select
                  value={settings.units}
                  onValueChange={(v) => update("units", v as DashboardSettings["units"])}
                >
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="metric">Metric</SelectItem>
                    <SelectItem value="imperial">Imperial</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2 rounded-md border border-border/60 bg-card/40 p-3">
              <Label className="text-sm">Currency</Label>
              <Select
                value={settings.currency}
                onValueChange={(v) => update("currency", v as DashboardSettings["currency"])}
              >
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD — US Dollar</SelectItem>
                  <SelectItem value="EUR">EUR — Euro</SelectItem>
                  <SelectItem value="ZAR">ZAR — South African Rand</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 rounded-md border border-border/60 bg-card/40 p-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm">Grid row height</Label>
                <span className="font-mono text-xs text-muted-foreground">{settings.rowHeight}px</span>
              </div>
              <Slider
                min={20}
                max={80}
                step={2}
                value={[settings.rowHeight]}
                onValueChange={([v]) => update("rowHeight", v)}
              />
              <p className="text-xs text-muted-foreground">
                Larger rows make panels easier to resize on big screens.
              </p>
            </div>

            <Toggle
              k="snapToGrid"
              label="Snap to grid"
              hint="When off, panels move with finer spacing for free-form layouts."
            />
            <Toggle
              k="verticalGravity"
              label="Vertical gravity compaction"
              hint="When on, panels automatically snap upwards to fill empty space."
            />
          </TabsContent>
        </Tabs>

        <Separator className="my-4" />
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              reset();
              toast.success("Dashboard reset to defaults");
            }}
          >
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset
          </Button>
          <Button size="sm" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
