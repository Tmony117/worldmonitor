import { type ReactNode } from "react";
import { GridLayout, useContainerWidth } from "react-grid-layout";
import { GripVertical } from "lucide-react";
import { COLS, useDashboardLayout, type PanelId } from "@/hooks/use-dashboard-layout";
import { useDashboardSettings } from "@/hooks/use-dashboard-settings";

type PanelDef = {
  id: PanelId;
  render: () => ReactNode;
};

export function DashboardGrid({
  panels,
  disabled = false,
}: {
  panels: PanelDef[];
  disabled?: boolean;
}) {
  const { width, containerRef, mounted } = useContainerWidth({ initialWidth: 1200 });
  const { layout, save } = useDashboardLayout();
  const { settings } = useDashboardSettings();

  const visibleIds = new Set(panels.map((p) => p.id));
  const activeLayout = layout.filter((l) => visibleIds.has(l.i as PanelId));
  const margin: [number, number] = settings.snapToGrid ? [12, 12] : [6, 6];

  return (
    <div ref={containerRef} className="pointer-events-none h-full w-full">
      {mounted && (
        <GridLayout
          className="pointer-events-none"
          width={width}
          layout={activeLayout}
          gridConfig={{
            cols: COLS,
            rowHeight: settings.rowHeight,
            margin,
            containerPadding: [0, 0],
            maxRows: Infinity,
          }}
          dragConfig={{
            enabled: true,
            bounded: false,
            handle: ".lov-drag-handle",
            threshold: 4,
          }}
          resizeConfig={{ enabled: true, handles: ["se"] }}
          onLayoutChange={save}
        >
          {panels.map((p) => (
            <div
              key={p.id}
              className={`group relative ${disabled ? "pointer-events-none" : "pointer-events-auto"}`}
            >
              <div className="absolute inset-0 overflow-hidden">{p.render()}</div>
              <div
                className={`lov-drag-handle absolute left-1/2 top-1 z-50 h-5 w-12 -translate-x-1/2 items-center justify-center rounded-b-md bg-card/90 text-muted-foreground shadow ring-1 ring-border transition-opacity active:cursor-grabbing ${
                  disabled ? "pointer-events-none hidden opacity-0" : "flex opacity-0 group-hover:opacity-100"
                }`}
                aria-label="Drag to move"
              >
                <GripVertical className="h-3 w-3 rotate-90" />
              </div>
            </div>
          ))}
        </GridLayout>
      )}
    </div>
  );
}
