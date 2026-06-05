import { type ReactNode, useState, useEffect } from "react";
import { GridLayout, useContainerWidth, noCompactor, verticalCompactor } from "react-grid-layout";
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
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const { width, containerRef, mounted } = useContainerWidth({ initialWidth: 1200 });
  const { layout, save } = useDashboardLayout();
  const { settings } = useDashboardSettings();

  const visibleIds = new Set(panels.map((p) => p.id));
  const layoutIds = new Set(layout.map((l) => l.i));
  // For panels without a saved layout entry (e.g. freshly pinned news cards),
  // inject a fallback position so they render immediately
  const fallbackEntries = panels
    .filter((p) => !layoutIds.has(p.id))
    .map((p, i) => ({ i: p.id, x: (i % 3) * 4, y: 0, w: 4, h: 7, minW: 3, minH: 5 }));
  const activeLayout = [
    ...layout.filter((l) => visibleIds.has(l.i as PanelId)),
    ...fallbackEntries,
  ];
  const margin: [number, number] = settings.snapToGrid ? [12, 12] : [6, 6];

  return (
    <div ref={containerRef} className="pointer-events-none h-full w-full">
      {isMounted && mounted && (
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
          compactor={settings.verticalGravity ? verticalCompactor : noCompactor}
        >
          {panels.map((p) => {
            const item = activeLayout.find((l) => l.i === p.id);
            let exitClass = "";
            if (item) {
              const centerX = item.x + item.w / 2;
              if (centerX <= 4) {
                exitClass = "-translate-x-[100vw] sm:-translate-x-[80vw] lg:-translate-x-[60vw]";
              } else if (centerX >= 8) {
                exitClass = "translate-x-[100vw] sm:translate-x-[80vw] lg:translate-x-[60vw]";
              } else {
                if (item.y < 3) {
                  exitClass = "-translate-y-[100vh] sm:-translate-y-[80vh]";
                } else {
                  exitClass = "translate-y-[100vh] sm:translate-y-[80vh]";
                }
              }
            }

            return (
              <div
                key={p.id}
                className={`group relative ${disabled ? "pointer-events-none" : "pointer-events-auto"}`}
              >
                <div
                  className={`absolute inset-0 overflow-hidden transition-all duration-700 ease-in-out ${
                    disabled
                      ? `${exitClass} opacity-0 scale-95 blur-[2px]`
                      : "translate-x-0 translate-y-0 opacity-100 scale-100 blur-0"
                  }`}
                >
                  {p.render()}
                </div>
                <div
                  className={`lov-drag-handle absolute left-1/2 top-1 z-50 h-5 w-12 -translate-x-1/2 items-center justify-center rounded-b-md bg-card/90 text-muted-foreground shadow ring-1 ring-border transition-opacity active:cursor-grabbing ${
                    disabled ? "pointer-events-none hidden opacity-0" : "flex opacity-0 group-hover:opacity-100"
                  }`}
                  aria-label="Drag to move"
                >
                  <GripVertical className="h-3 w-3 rotate-90" />
                </div>
              </div>
            );
          })}
        </GridLayout>
      )}
    </div>
  );
}
