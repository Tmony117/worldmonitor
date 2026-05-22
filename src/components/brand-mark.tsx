import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="relative h-7 w-7">
        <div className="absolute inset-0 rounded-md bg-gradient-to-br from-primary to-accent" />
        <div className="absolute inset-[3px] rounded-[5px] bg-background" />
        <div className="absolute inset-0 grid place-items-center">
          <div className="h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_2px_var(--accent)]" />
        </div>
      </div>
      <div className="leading-none">
        <div className="font-display text-[15px] font-semibold tracking-tight">
          Afri<span className="text-accent">Min</span>
        </div>
        <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Intelligence
        </div>
      </div>
    </div>
  );
}
