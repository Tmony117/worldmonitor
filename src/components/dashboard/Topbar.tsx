import { Search, Bell, LogOut, Sparkles, Newspaper, Sun, Moon } from "lucide-react";
import { useEffect, useState } from "react";
import type { DeepDiveModal } from "@/components/dashboard/DeepDiveModals";
import { useNavigate } from "@tanstack/react-router";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { BrandMark } from "@/components/brand-mark";
import { KpiChips } from "@/components/dashboard/KpiChips";
import { useAuth } from "@/hooks/use-auth";
import { useDashboardSettings } from "@/hooks/use-dashboard-settings";
import { useTheme } from "@/hooks/use-theme";

export function Topbar({
  onUpgrade,
  onToggleNews,
  onOpenSettings,
  onOpenAccountSettings,
  onOpenDeepDive,
}: {
  onUpgrade: () => void;
  onToggleNews?: () => void;
  onOpenSettings?: () => void;
  onOpenAccountSettings?: () => void;
  onOpenDeepDive?: (modal: DeepDiveModal) => void;
}) {
  const { settings } = useDashboardSettings();
  const { user, logout, downgrade } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isPro = mounted && user?.tier === "pro";
  const initials = mounted ? (user?.name || "U").slice(0, 2).toUpperCase() : "";

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur">
      <BrandMark />
      <div className="ml-3 hidden text-[11px] uppercase tracking-[0.18em] text-muted-foreground md:flex md:items-center md:gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_6px_var(--primary)]" />
        Live
      </div>

      {settings.showKpis && (
        <div className="ml-4">
          <KpiChips onChipClick={onOpenDeepDive} />
        </div>
      )}

      <div className="relative ml-3 hidden flex-1 max-w-sm md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search sites, operators, articles…"
          className="h-9 pl-9 pr-16 bg-card border-border"
        />
        <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
          ⌘K
        </kbd>
      </div>

      <div className="ml-auto flex items-center gap-2">
        {isPro ? (
          <Badge className="bg-accent/15 text-accent border-accent/30 border hover:bg-accent/15">
            <Sparkles className="mr-1 h-3 w-3" /> Pro
          </Badge>
        ) : (
          <>
            <Badge variant="outline" className="border-border text-muted-foreground">
              Free
            </Badge>
            <Button
              size="sm"
              onClick={onUpgrade}
              className="h-8 bg-accent text-accent-foreground hover:bg-accent/90"
            >
              <Sparkles className="mr-1 h-3.5 w-3.5" /> Upgrade
            </Button>
          </>
        )}

        {onToggleNews && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleNews}
            className="h-9 w-9 text-muted-foreground hover:text-foreground"
            aria-label="Toggle newsroom"
          >
            <Newspaper className="h-[18px] w-[18px]" />
          </Button>
        )}

        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          className="h-9 w-9 text-muted-foreground hover:text-foreground"
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        >
          {theme === "dark" ? <Sun className="h-[18px] w-[18px] text-amber-500" /> : <Moon className="h-[18px] w-[18px] text-sky-400" />}
        </Button>

        <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground">
          <Bell className="h-[18px] w-[18px]" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="grid h-9 w-9 place-items-center rounded-full bg-secondary text-sm font-medium ring-1 ring-border hover:ring-primary/40">
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-secondary text-foreground text-xs">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="flex flex-col">
              <span className="text-sm">{user?.name}</span>
              <span className="text-xs font-normal text-muted-foreground">{user?.email}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => onOpenAccountSettings?.()}>Account settings</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onOpenSettings?.()}>Dashboard preferences</DropdownMenuItem>
            <DropdownMenuItem>Billing</DropdownMenuItem>
            {isPro && (
              <DropdownMenuItem onSelect={() => downgrade()}>
                Switch to Free (demo)
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => {
                logout();
                navigate({ to: "/" });
              }}
              className="text-destructive focus:text-destructive"
            >
              <LogOut className="mr-2 h-4 w-4" /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
