import { type ReactNode } from "react";
import { GridLayout, useContainerWidth } from "react-grid-layout";
import { GripVertical } from "lucide-react";
import { COLS, ROW_HEIGHT, useDashboardLayout, type PanelId } from "@/hooks/use-dashboard-layout";

type PanelDef = {
  id: PanelId;
  render: () => ReactNode;
};

export function DashboardGrid({ panels }: { panels: PanelDef[] }) {
  const { width, containerRef, mounted } = useContainerWidth({ initialWidth: 1200 });
  const { layout, save } = useDashboardLayout();

  const visibleIds = new Set(panels.map((p) => p.id));
  const activeLayout = layout.filter((l) => visibleIds.has(l.i as PanelId));

  return (
    <div ref={containerRef} className="h-full w-full">
      {mounted && (
        <GridLayout
          width={width}
          layout={activeLayout}
          gridConfig={{
            cols: COLS,
            rowHeight: ROW_HEIGHT,
            margin: [12, 12],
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
            <div key={p.id} className="group relative">
              <div className="absolute inset-0 overflow-hidden">{p.render()}</div>
              {/* Floating drag handle — appears top-center on hover */}
              <div
                className="lov-drag-handle absolute left-1/2 top-1 z-50 flex h-5 w-12 -translate-x-1/2 items-center justify-center rounded-b-md bg-card/90 text-muted-foreground opacity-0 shadow ring-1 ring-border transition-opacity group-hover:opacity-100"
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
