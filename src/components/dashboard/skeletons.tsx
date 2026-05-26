import { Skeleton } from "@/components/ui/skeleton";

export function MapSkeleton() {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-lg border border-border bg-card">
      <Skeleton className="absolute inset-0 rounded-none" />
      <div className="absolute left-4 top-4 space-y-2">
        <Skeleton className="h-7 w-56" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-14 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      </div>
      <div className="absolute bottom-4 left-4 space-y-1.5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-3 w-28" />
      </div>
    </div>
  );
}

export function NewsSkeleton() {
  return (
    <div className="space-y-3 p-3">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="rounded-lg border border-border bg-card p-3">
          <Skeleton className="aspect-video w-full rounded-md" />
          <Skeleton className="mt-3 h-4 w-5/6" />
          <Skeleton className="mt-2 h-3 w-3/5" />
          <div className="mt-3 space-y-1.5">
            <Skeleton className="h-2.5 w-full" />
            <Skeleton className="h-2.5 w-11/12" />
            <Skeleton className="h-2.5 w-9/12" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function BriefListSkeleton() {
  return (
    <div className="space-y-2.5 p-3">
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="rounded-lg border border-border bg-background/60 p-3">
          <Skeleton className="h-2.5 w-24" />
          <Skeleton className="mt-2 h-4 w-11/12" />
          <div className="mt-3 space-y-1.5">
            <Skeleton className="h-2.5 w-full" />
            <Skeleton className="h-2.5 w-10/12" />
            <Skeleton className="h-2.5 w-8/12" />
          </div>
          <div className="mt-3 flex items-center justify-between">
            <Skeleton className="h-2.5 w-16" />
            <Skeleton className="h-2.5 w-12" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function VideoListSkeleton() {
  return (
    <div className="space-y-3 p-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="overflow-hidden rounded-lg border border-border bg-background/60">
          <Skeleton className="aspect-video w-full rounded-none" />
          <div className="space-y-2 p-3">
            <Skeleton className="h-4 w-5/6" />
            <div className="flex items-center justify-between">
              <Skeleton className="h-2.5 w-20" />
              <Skeleton className="h-2.5 w-16" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="flex h-full items-center gap-6 px-5">
      <Skeleton className="h-10 w-40" />
      <div className="h-8 w-px bg-border" />
      <div className="flex gap-8">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="space-y-1.5">
            <Skeleton className="h-2.5 w-14" />
            <Skeleton className="h-4 w-20" />
          </div>
        ))}
      </div>
      <div className="ml-auto">
        <Skeleton className="h-10 w-40" />
      </div>
    </div>
  );
}
