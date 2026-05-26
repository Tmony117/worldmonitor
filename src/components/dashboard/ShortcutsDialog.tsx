import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Keyboard } from "lucide-react";

const groups = [
  {
    title: "Navigation",
    items: [
      ["⌘ K", "Open search"],
      ["G then D", "Go to Dashboard"],
      ["G then N", "Toggle newsroom"],
      ["?", "Show this dialog"],
    ],
  },
  {
    title: "Map",
    items: [
      ["F", "Frame Africa"],
      ["1–6", "Toggle commodity filter"],
      ["Esc", "Clear selection"],
    ],
  },
  {
    title: "Workspace",
    items: [
      [",", "Open settings"],
      ["U", "Open upgrade dialog"],
      ["⇧ L", "Sign out"],
    ],
  },
];

export function ShortcutsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display">
            <Keyboard className="h-4 w-4 text-primary" /> Keyboard shortcuts
          </DialogTitle>
          <DialogDescription>Move faster across the workspace.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {groups.map((g) => (
            <div key={g.title}>
              <div className="mb-2 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                {g.title}
              </div>
              <ul className="space-y-1.5">
                {g.items.map(([k, v]) => (
                  <li key={k} className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-foreground/90">{v}</span>
                    <kbd className="rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                      {k}
                    </kbd>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
