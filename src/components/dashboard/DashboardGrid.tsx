import { useRef, type ReactNode } from "react";
import { GridLayout, useContainerWidth } from "react-grid-layout";
import { GripVertical, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { COLS, ROW_HEIGHT, useDashboardLayout, type PanelId } from "@/hooks/use-dashboard-layout";

type PanelDef = {
  id: PanelId;
  title: string;
  render: () => ReactNode;
  onClose?: () => void;
};

export function DashboardGrid({ panels }: { panels: PanelDef[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const width = useContainerWidth(containerRef);
  const { layout, save } = useDashboardLayout();

  // Only include layout entries for panels currently rendered
  const visibleIds = new Set(panels.map((p) => p.id));
  const activeLayout = layout.filter((l) => visibleIds.has(l.i as PanelId));

  return (
    <div ref={containerRef} className="h-full w-full">
      {width > 0 && (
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
          resizeConfig={{
            enabled: true,
            handles: ["se"],
          }}
          onLayoutChange={save}
        >
          {panels.map((p) => (
            <div key={p.id} className="group">
              <PanelShell title={p.title} onClose={p.onClose}>
                {p.render()}
              </PanelShell>
            </div>
          ))}
        </GridLayout>
      )}
    </div>
  );
}

function PanelShell({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose?: () => void;
  children: ReactNode;
}) {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card/85 shadow-2xl backdrop-blur-xl">
      <div
        className={cn(
          "lov-drag-handle flex shrink-0 items-center justify-between gap-2 border-b border-border/50 px-3 py-1.5",
          "bg-secondary/30",
        )}
      >
        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          <GripVertical className="h-3 w-3 opacity-50 group-hover:opacity-100" />
          {title}
        </div>
        {onClose && (
          <button
            onClick={onClose}
            onMouseDown={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            className="rounded p-0.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
            aria-label="Close panel"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-3">{children}</div>
    </div>
  );
}
