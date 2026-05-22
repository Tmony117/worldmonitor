import { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Play, Sparkles, Lock, ExternalLink, Clock, Newspaper } from "lucide-react";
import { NEWS, type NewsArticle } from "@/data/news";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

export function NewsRail({ onUpgrade }: { onUpgrade: () => void }) {
  const { user } = useAuth();
  const isPro = user?.tier === "pro";
  const [openVideo, setOpenVideo] = useState<NewsArticle | null>(null);

  return (
    <div className="flex h-full flex-col rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <div className="flex items-center gap-2">
          <Newspaper className="h-4 w-4 text-accent" />
          <div className="font-display text-sm font-semibold">Newsroom</div>
        </div>
        <Badge variant="outline" className="border-border text-[10px] text-muted-foreground">
          {NEWS.length} stories · live
        </Badge>
      </div>

      <Tabs defaultValue="briefs" className="flex flex-1 flex-col overflow-hidden">
        <TabsList className="m-2 grid grid-cols-2 bg-secondary">
          <TabsTrigger value="briefs" className="data-[state=active]:bg-background">
            <Sparkles className="mr-1.5 h-3.5 w-3.5" /> AI Briefs
          </TabsTrigger>
          <TabsTrigger value="video" className="data-[state=active]:bg-background">
            <Play className="mr-1.5 h-3.5 w-3.5" /> Video
          </TabsTrigger>
        </TabsList>

        <TabsContent value="briefs" className="m-0 flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="space-y-2.5 p-3">
              {NEWS.map((a) => (
                <BriefCard
                  key={a.id}
                  article={a}
                  locked={a.proOnly && !isPro}
                  onUpgrade={onUpgrade}
                />
              ))}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="video" className="m-0 flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="space-y-3 p-3">
              {NEWS.map((a) => (
                <VideoCard
                  key={a.id}
                  article={a}
                  locked={a.proOnly && !isPro}
                  onPlay={() => setOpenVideo(a)}
                  onUpgrade={onUpgrade}
                />
              ))}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>

      <Dialog open={!!openVideo} onOpenChange={(o) => !o && setOpenVideo(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">{openVideo?.title}</DialogTitle>
            <DialogDescription>
              {openVideo?.source} · {openVideo?.publishedAt}
            </DialogDescription>
          </DialogHeader>
          <div className="relative aspect-video overflow-hidden rounded-md bg-black">
            {openVideo && (
              <img
                src={openVideo.videoThumb}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-60"
              />
            )}
            <div className="absolute inset-0 grid place-items-center">
              <div className="rounded-full bg-background/80 p-5 backdrop-blur">
                <Play className="h-8 w-8 fill-foreground text-foreground" />
              </div>
            </div>
            <div className="absolute bottom-3 left-3 rounded bg-background/80 px-2 py-1 text-[11px] uppercase tracking-widest text-muted-foreground backdrop-blur">
              Demo playback · {openVideo?.durationSec}s
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function BriefCard({
  article,
  locked,
  onUpgrade,
}: {
  article: NewsArticle;
  locked: boolean;
  onUpgrade: () => void;
}) {
  return (
    <div className="group relative rounded-lg border border-border bg-background/60 p-3 transition-colors hover:border-primary/40">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest">
        <Sparkles className="h-3 w-3 text-accent" />
        <span className="text-accent">AI Summary</span>
        <span className="text-muted-foreground">· {article.commodity} · {article.country}</span>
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
        <span className="flex items-center gap-1">
          <Clock className="h-2.5 w-2.5" /> {article.publishedAt}
        </span>
      </div>

      {locked && (
        <div className="absolute inset-0 grid place-items-center rounded-lg bg-card/70 backdrop-blur-[2px]">
          <Button size="sm" onClick={onUpgrade} className="bg-accent text-accent-foreground hover:bg-accent/90">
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
}: {
  article: NewsArticle;
  locked: boolean;
  onPlay: () => void;
  onUpgrade: () => void;
}) {
  const mm = String(Math.floor(article.durationSec / 60)).padStart(1, "0");
  const ss = String(article.durationSec % 60).padStart(2, "0");
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-background/60">
      <button
        onClick={locked ? onUpgrade : onPlay}
        className="group relative block w-full"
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
            <div className="rounded-full bg-background/80 p-3 transition-transform group-hover:scale-110">
              {locked ? (
                <Lock className="h-5 w-5 text-accent" />
              ) : (
                <Play className="h-5 w-5 fill-foreground text-foreground" />
              )}
            </div>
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
          <span className="flex items-center gap-1">
            {article.country} <ExternalLink className="h-2.5 w-2.5" />
          </span>
        </div>
      </div>
    </div>
  );
}
