import { X, Sparkles, Play, Clock, ExternalLink } from "lucide-react";
import { type NewsArticle } from "@/data/news";

export function NewsCard({
  article,
  type,
  onClose,
}: {
  article: NewsArticle;
  type: "brief" | "video";
  onClose: () => void;
}) {
  return (
    <div className="pointer-events-auto flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card/90 shadow-2xl backdrop-blur-xl">
      {/* Video thumbnail (video type only) */}
      {type === "video" && (
        <div className="relative h-28 w-full shrink-0 overflow-hidden">
          <img
            src={article.videoThumb}
            alt=""
            className="h-full w-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          {/* Play badge */}
          <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-full bg-black/60 px-2 py-0.5 backdrop-blur">
            <Play className="h-3 w-3 fill-white text-white" />
            <span className="font-mono text-[10px] text-white">
              {String(Math.floor(article.durationSec / 60)).padStart(1, "0")}:
              {String(article.durationSec % 60).padStart(2, "0")}
            </span>
          </div>
          {/* Close button overlaid on thumbnail */}
          <button
            onClick={onClose}
            className="absolute right-2 top-2 rounded-full bg-black/50 p-1 text-white/80 backdrop-blur transition-colors hover:bg-black/70 hover:text-white focus:outline-none"
            aria-label="Remove from dashboard"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-2 px-3 pt-3">
        <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest">
          {type === "brief" ? (
            <>
              <Sparkles className="h-3 w-3 text-accent" />
              <span className="text-accent">AI Brief</span>
            </>
          ) : (
            <>
              <Play className="h-3 w-3 fill-accent text-accent" />
              <span className="text-accent">Video</span>
            </>
          )}
          <span className="text-muted-foreground">
            · {article.commodity} · {article.country}
          </span>
        </div>

        {/* Close button — only show for brief (video has it on thumbnail) */}
        {type === "brief" && (
          <button
            onClick={onClose}
            className="shrink-0 rounded-md p-0.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus:outline-none"
            aria-label="Remove from dashboard"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Title */}
      <div className="mt-1.5 px-3 text-sm font-semibold leading-snug">
        {article.title}
      </div>

      {/* Summary bullets */}
      <ul className="mt-2 flex-1 space-y-1 overflow-hidden px-3 text-xs text-muted-foreground">
        {article.summary.map((s, i) => (
          <li key={i} className="flex gap-1.5">
            <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/60" />
            <span className="line-clamp-2">{s}</span>
          </li>
        ))}
      </ul>

      {/* Footer */}
      <div className="mt-2 flex items-center justify-between border-t border-border/60 px-3 py-2 text-[10px] uppercase tracking-widest text-muted-foreground">
        <span className="truncate">{article.source}</span>
        <span className="flex shrink-0 items-center gap-1">
          <Clock className="h-2.5 w-2.5" />
          {article.publishedAt}
          <ExternalLink className="ml-1 h-2.5 w-2.5" />
        </span>
      </div>
    </div>
  );
}
