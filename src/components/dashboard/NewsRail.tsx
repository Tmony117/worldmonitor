import { useEffect, useMemo, useRef, useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Play,
  Pause,
  Sparkles,
  Lock,
  ExternalLink,
  Clock,
  Newspaper,
  Search,
  X,
  Volume2,
  Bookmark,
  Share2,
  Pin,
} from "lucide-react";
import { NEWS, type NewsArticle } from "@/data/news";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { BriefListSkeleton, VideoListSkeleton } from "./skeletons";
import { toast } from "sonner";

export function NewsRail({
  onUpgrade,
  onClose,
  onPinArticle,
  pinnedIds,
}: {
  onUpgrade: () => void;
  onClose?: () => void;
  onPinArticle?: (article: NewsArticle, type: "brief" | "video") => void;
  pinnedIds?: Set<string>;
}) {
  const { user } = useAuth();
  const isPro = user?.tier === "pro";
  const [openVideo, setOpenVideo] = useState<NewsArticle | null>(null);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"briefs" | "video">("briefs");

  // Per-tab skeleton: show on first mount + whenever tab switches
  const [tabLoading, setTabLoading] = useState(true);
  useEffect(() => {
    setTabLoading(true);
    const t = setTimeout(() => setTabLoading(false), 650);
    return () => clearTimeout(t);
  }, [tab]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return NEWS;
    return NEWS.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.commodity.toLowerCase().includes(q) ||
        a.country.toLowerCase().includes(q) ||
        a.source.toLowerCase().includes(q),
    );
  }, [query]);

  const videoItems = filtered;
  const briefItems = filtered;

  return (
    <div className="flex h-full flex-col bg-card">
      <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
        <div className="flex items-center gap-2">
          <div className="grid h-7 w-7 place-items-center rounded-md bg-accent/15 text-accent">
            <Newspaper className="h-4 w-4" />
          </div>
          <div>
            <div className="font-display text-sm font-semibold leading-none">Newsroom</div>
            <div className="mt-0.5 flex items-center gap-1 text-[10px] uppercase tracking-widest text-muted-foreground">
              <span className="h-1 w-1 rounded-full bg-primary shadow-[0_0_4px_var(--primary)]" />
              {NEWS.length} stories · live
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Badge variant="outline" className="border-accent/40 bg-accent/10 text-[10px] text-accent">
            AI
          </Badge>
          {onClose && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-7 w-7 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="border-b border-border/60 px-3 py-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search briefs, country, commodity…"
            className="h-8 pl-8 text-xs"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v as "briefs" | "video")}
        className="flex flex-1 flex-col overflow-hidden"
      >
        <TabsList className="mx-3 mt-2 grid grid-cols-2 bg-secondary">
          <TabsTrigger value="briefs" className="data-[state=active]:bg-background">
            <Sparkles className="mr-1.5 h-3.5 w-3.5" /> AI Briefs
          </TabsTrigger>
          <TabsTrigger value="video" className="data-[state=active]:bg-background">
            <Play className="mr-1.5 h-3.5 w-3.5" /> Video
          </TabsTrigger>
        </TabsList>

        <TabsContent value="briefs" className="m-0 flex-1 overflow-hidden">
          {tabLoading ? (
            <BriefListSkeleton />
          ) : briefItems.length === 0 ? (
            <EmptyState label="No briefs match your search." />
          ) : (
            <ScrollArea className="h-full">
              <div className="space-y-2.5 p-3">
                {briefItems.map((a) => (
                  <BriefCard
                    key={a.id}
                    article={a}
                    locked={a.proOnly && !isPro}
                    onUpgrade={onUpgrade}
                    onPin={onPinArticle ? () => onPinArticle(a, "brief") : undefined}
                    isPinned={pinnedIds?.has(`brief-${a.id}`) ?? false}
                  />
                ))}
              </div>
            </ScrollArea>
          )}
        </TabsContent>

        <TabsContent value="video" className="m-0 flex-1 overflow-hidden">
          {tabLoading ? (
            <VideoListSkeleton />
          ) : videoItems.length === 0 ? (
            <EmptyState label="No videos match your search." />
          ) : (
            <ScrollArea className="h-full">
              <div className="space-y-3 p-3">
                {videoItems.map((a) => (
                  <VideoCard
                    key={a.id}
                    article={a}
                    locked={a.proOnly && !isPro}
                    onPlay={() => setOpenVideo(a)}
                    onUpgrade={onUpgrade}
                    onPin={onPinArticle ? () => onPinArticle(a, "video") : undefined}
                    isPinned={pinnedIds?.has(`video-${a.id}`) ?? false}
                  />
                ))}
              </div>
            </ScrollArea>
          )}
        </TabsContent>
      </Tabs>

      <VideoPlayerDialog article={openVideo} onClose={() => setOpenVideo(null)} />
    </div>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="grid h-full place-items-center p-6 text-center">
      <div className="space-y-2 text-muted-foreground">
        <Search className="mx-auto h-5 w-5 opacity-60" />
        <div className="text-xs">{label}</div>
      </div>
    </div>
  );
}

function BriefCard({
  article,
  locked,
  onUpgrade,
  onPin,
  isPinned,
}: {
  article: NewsArticle;
  locked: boolean;
  onUpgrade: () => void;
  onPin?: () => void;
  isPinned?: boolean;
}) {
  const [saved, setSaved] = useState(false);
  return (
    <div
      onClick={() => {
        if (locked) {
          onUpgrade();
          return;
        }
        if (onPin) {
          onPin();
          toast.success(isPinned ? "Removed from dashboard" : "Brief pinned to dashboard");
        }
      }}
      className={cn(
        "group relative rounded-lg border bg-background/60 p-3 transition-all duration-200 cursor-pointer select-none active:scale-[0.98]",
        isPinned
          ? "border-accent bg-accent/5 shadow-[0_0_12px_rgba(var(--accent-rgb),0.05)]"
          : "border-border hover:border-primary/45 hover:bg-background/80"
      )}
    >
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest">
        <Sparkles className="h-3 w-3 text-accent" />
        <span className="text-accent">AI Summary</span>
        <span className="text-muted-foreground">
          · {article.commodity} · {article.country}
        </span>
      </div>
      <div className="mt-1.5 text-sm font-medium leading-snug">{article.title}</div>
      <ul
        className={cn(
          "mt-2.5 space-y-1.5 text-xs text-muted-foreground",
          locked && "blur-sm select-none",
        )}
      >
        {article.summary.map((s, i) => (
          <li key={i}>• {s}</li>
        ))}
      </ul>
      <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2 text-[10px] uppercase tracking-widest text-muted-foreground">
        <span>{article.source}</span>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1">
            <Clock className="h-2.5 w-2.5" /> {article.publishedAt}
          </span>
          {onPin && (
            <div
              className={cn(
                "transition-colors text-muted-foreground/60 group-hover:text-foreground",
                isPinned && "text-accent",
              )}
              title={isPinned ? "Pinned to dashboard" : "Click card to pin to dashboard"}
            >
              <Pin className={cn("h-3 w-3", isPinned && "fill-current")} />
            </div>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setSaved((v) => !v);
              toast.success(saved ? "Removed from saved" : "Saved to your reading list");
            }}
            className={cn(
              "transition-colors hover:text-foreground",
              saved ? "text-accent" : "text-muted-foreground",
            )}
            aria-label="Save brief"
          >
            <Bookmark className={cn("h-3 w-3", saved && "fill-current")} />
          </button>
        </div>
      </div>

      {locked && (
        <div className="absolute inset-0 grid place-items-center rounded-lg bg-card/75 backdrop-blur-[2.5px]">
          <Button
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onUpgrade();
            }}
            className="bg-accent text-accent-foreground hover:bg-accent/90"
          >
            <Lock className="mr-1.5 h-3.5 w-3.5" /> Unlock with Pro
          </Button>
        </div>
      )}
    </div>
  );
}

function VideoCard({
  article,
  locked,
  onPlay,
  onUpgrade,
  onPin,
  isPinned,
}: {
  article: NewsArticle;
  locked: boolean;
  onPlay: () => void;
  onUpgrade: () => void;
  onPin?: () => void;
  isPinned?: boolean;
}) {
  const mm = String(Math.floor(article.durationSec / 60)).padStart(1, "0");
  const ss = String(article.durationSec % 60).padStart(2, "0");
  return (
    <div
      onClick={() => {
        if (locked) {
          onUpgrade();
          return;
        }
        if (onPin) {
          onPin();
          toast.success(isPinned ? "Removed from dashboard" : "Video pinned to dashboard");
        }
      }}
      className={cn(
        "overflow-hidden rounded-lg border bg-background/60 transition-all duration-200 cursor-pointer select-none active:scale-[0.98]",
        isPinned
          ? "border-accent bg-accent/5 shadow-[0_0_12px_rgba(var(--accent-rgb),0.05)]"
          : "border-border hover:border-primary/45 hover:bg-background/80"
      )}
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          if (locked) onUpgrade();
          else onPlay();
        }}
        className="group relative block w-full cursor-pointer"
      >
        <div className="relative aspect-video overflow-hidden bg-secondary">
          <img
            src={article.videoThumb}
            alt=""
            className={cn(
              "h-full w-full object-cover transition-transform duration-500 group-hover:scale-105",
              locked && "blur-sm",
            )}
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/20" />
          <div className="absolute inset-0 grid place-items-center">
            <div className="rounded-full bg-background/85 p-3 shadow-xl transition-transform group-hover:scale-110">
              {locked ? (
                <Lock className="h-5 w-5 text-accent" />
              ) : (
                <Play className="h-5 w-5 fill-foreground text-foreground" />
              )}
            </div>
          </div>
          <div className="absolute left-2 top-2 flex items-center gap-1">
            <Badge className="border-0 bg-black/60 text-[10px] text-white backdrop-blur">
              {article.commodity}
            </Badge>
            {article.proOnly && (
              <Badge className="border-0 bg-accent text-[10px] text-accent-foreground">
                Pro
              </Badge>
            )}
          </div>
          <div className="absolute bottom-2 right-2 rounded bg-background/80 px-1.5 py-0.5 font-mono text-[10px] backdrop-blur">
            {mm}:{ss}
          </div>
        </div>
      </button>
      <div className="p-3">
        <div className="text-sm font-medium leading-snug">{article.title}</div>
        <div className="mt-1.5 flex items-center justify-between text-[10px] uppercase tracking-widest text-muted-foreground">
          <span>{article.source}</span>
          <div className="flex items-center gap-2">
            {onPin && (
              <div
                className={cn(
                  "transition-colors text-muted-foreground/60 group-hover:text-foreground",
                  isPinned && "text-accent",
                )}
                title={isPinned ? "Pinned to dashboard" : "Click card to pin to dashboard"}
              >
                <Pin className={cn("h-3 w-3", isPinned && "fill-current")} />
              </div>
            )}
            <span className="flex items-center gap-1">
              {article.country} <ExternalLink className="h-2.5 w-2.5" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function VideoPlayerDialog({
  article,
  onClose,
}: {
  article: NewsArticle | null;
  onClose: () => void;
}) {
  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    if (!article) {
      setElapsed(0);
      setPlaying(true);
      return;
    }
    setElapsed(0);
    setPlaying(true);
  }, [article?.id]);

  useEffect(() => {
    if (!article || !playing) return;
    tickRef.current = window.setInterval(() => {
      setElapsed((e) => {
        if (e >= article.durationSec) {
          setPlaying(false);
          return article.durationSec;
        }
        return e + 1;
      });
    }, 1000);
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
    };
  }, [playing, article]);

  if (!article) return null;
  const pct = Math.min(100, (elapsed / article.durationSec) * 100);
  const fmt = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(1, "0")}:${String(s % 60).padStart(2, "0")}`;

  return (
    <Dialog open={!!article} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display">{article.title}</DialogTitle>
          <DialogDescription>
            {article.source} · {article.publishedAt} · {article.country}
          </DialogDescription>
        </DialogHeader>
        <div className="relative aspect-video overflow-hidden rounded-md bg-black">
          <img
            src={article.videoThumb}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <button
            onClick={() => setPlaying((p) => !p)}
            className="absolute inset-0 grid place-items-center"
            aria-label={playing ? "Pause" : "Play"}
          >
            <div className="rounded-full bg-background/85 p-5 backdrop-blur transition-transform hover:scale-105">
              {playing ? (
                <Pause className="h-7 w-7 fill-foreground text-foreground" />
              ) : (
                <Play className="h-7 w-7 fill-foreground text-foreground" />
              )}
            </div>
          </button>
          {/* Controls bar */}
          <div className="absolute inset-x-0 bottom-0 p-3">
            <div className="h-1 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full bg-accent transition-[width] duration-1000 ease-linear"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-white/85">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPlaying((p) => !p)}
                  className="rounded p-1 hover:bg-white/10"
                  aria-label={playing ? "Pause" : "Play"}
                >
                  {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
                <Volume2 className="h-3.5 w-3.5 opacity-80" />
                <span className="font-mono">
                  {fmt(elapsed)} / {fmt(article.durationSec)}
                </span>
              </div>
              <span className="rounded bg-black/40 px-1.5 py-0.5 text-[10px] uppercase tracking-widest">
                Demo playback
              </span>
            </div>
          </div>
        </div>

        {/* AI summary alongside */}
        <div className="rounded-md border border-border/60 bg-background/50 p-3">
          <div className="mb-1.5 flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-accent">
            <Sparkles className="h-3 w-3" /> Key takeaways
          </div>
          <ul className="space-y-1.5 text-xs text-muted-foreground">
            {article.summary.map((s, i) => (
              <li key={i}>• {s}</li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-[11px] text-muted-foreground">
            {article.commodity} · {article.country}
          </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => toast.success("Link copied (demo)")}
            >
              <Share2 className="mr-1.5 h-3.5 w-3.5" /> Share
            </Button>
            <Button
              size="sm"
              onClick={() => toast.success("Added to reading list")}
            >
              <Bookmark className="mr-1.5 h-3.5 w-3.5" /> Save
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
