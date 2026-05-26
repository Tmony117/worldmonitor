import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Map as MapIcon,
  Newspaper,
  FileBarChart,
  Settings,
  Lock,
  HelpCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";

const items = [
  { label: "Dashboard", icon: LayoutDashboard, to: "/dashboard" as const, pro: false },
  { label: "Sites", icon: MapIcon, to: "/dashboard" as const, pro: false },
  { label: "News", icon: Newspaper, to: "/dashboard" as const, pro: false },
  { label: "Reports", icon: FileBarChart, to: "/dashboard" as const, pro: true },
];

export function AppSidebar({
  onOpenSettings,
  onOpenHelp,
}: {
  onOpenSettings?: () => void;
  onOpenHelp?: () => void;
}) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { user } = useAuth();
  const isPro = user?.tier === "pro";

  return (
    <TooltipProvider delayDuration={150}>
      <aside className="flex h-full w-14 shrink-0 flex-col items-center gap-1 border-r border-border bg-sidebar py-3">
        {items.map((it) => {
          const Active = path === it.to;
          const locked = it.pro && !isPro;
          return (
            <Tooltip key={it.label}>
              <TooltipTrigger asChild>
                <Link
                  to={it.to}
                  className={cn(
                    "relative grid h-10 w-10 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground",
                    Active && "bg-sidebar-accent text-foreground",
                  )}
                >
                  <it.icon className="h-[18px] w-[18px]" />
                  {locked && (
                    <Lock className="absolute right-1 top-1 h-2.5 w-2.5 text-accent" />
                  )}
                  {Active && (
                    <span className="absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-r bg-primary shadow-[0_0_8px_var(--primary)]" />
                  )}
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right">
                {it.label}
                {locked && <span className="ml-1 text-accent">· Pro</span>}
              </TooltipContent>
            </Tooltip>
          );
        })}
        <div className="mt-auto flex flex-col gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={onOpenHelp}
                className="grid h-10 w-10 place-items-center rounded-md text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
              >
                <HelpCircle className="h-[18px] w-[18px]" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Shortcuts</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={onOpenSettings}
                className="grid h-10 w-10 place-items-center rounded-md text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
              >
                <Settings className="h-[18px] w-[18px]" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Settings</TooltipContent>
          </Tooltip>
        </div>
      </aside>
    </TooltipProvider>
  );
}
