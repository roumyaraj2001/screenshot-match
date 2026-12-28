import { Play } from "lucide-react";
import { useMemo, useState, useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import type { MediaItem } from "@/lib/site.functions";
import { cn } from "@/lib/utils";
import { Lightbox } from "./lightbox";

const BATCH = 24;

export function PlayBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid size-16 place-items-center rounded-full bg-lime text-ink transition-transform duration-300 group-hover:scale-110",
        className,
      )}
    >
      <Play className="ml-0.5 size-6 fill-current" aria-hidden="true" />
    </span>
  );
}

function watchWidth(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}
const columnCount = () => (window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1);

function frame(item: MediaItem) {
  const video = item.kind === "video";
  return { width: item.width ?? (video ? 1280 : 1200), height: item.height ?? (video ? 720 : 900) };
}

/** Masonry wall of photos and films that opens full screen. */
export function Gallery({ items, emptyText }: { items: MediaItem[]; emptyText: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const [shown, setShown] = useState(BATCH);

  // The server does not know the screen width: it sends plain CSS columns, balanced after load.
  const count = useSyncExternalStore(watchWidth, columnCount, () => 0);
  const columns = useMemo(() => {
    const visible = items.slice(0, shown).map((item, position) => ({ item, position }));
    if (count === 0) return [visible];
    const stacks = Array.from({ length: count }, () => ({
      height: 0,
      entries: [] as typeof visible,
    }));
    for (const entry of visible) {
      const { width, height } = frame(entry.item);
      const shortest = stacks.reduce((best, stack) =>
        stack.height < best.height - 0.01 ? stack : best,
      );
      shortest.entries.push(entry);
      shortest.height += height / width;
    }
    return stacks.map((stack) => stack.entries);
  }, [items, shown, count]);

  if (items.length === 0) {
    return (
      <p className="border border-border bg-paper px-6 py-16 text-center text-muted-foreground">
        {emptyText}
      </p>
    );
  }

  return (
    <>
      <div
        className={
          count === 0 ? "columns-1 gap-4 sm:columns-2 lg:columns-3" : "flex items-start gap-4"
        }
      >
        {columns.map((entries, column) => (
          <div key={column} className={count === 0 ? "contents" : "min-w-0 flex-1"}>
            {entries.map(({ item, position }) => {
              const { width, height } = frame(item);
              const still = item.kind === "video" ? item.poster_url : (item.thumb_url ?? item.url);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIndex(position)}
                  aria-label={`${item.kind === "video" ? "Play" : "View"} ${item.title || "untitled work"}`}
                  className="group relative mb-4 block w-full cursor-pointer break-inside-avoid overflow-hidden bg-charcoal text-left focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-royal"
                >
                  {still ? (
                    <img
                      src={still}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      width={width}
                      height={height}
                      className="h-auto w-full transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <span className="block" style={{ aspectRatio: `${width} / ${height}` }} />
                  )}
                  {item.kind === "video" && <PlayBadge className="absolute inset-0 m-auto" />}
                  {item.title && (
                    <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-ink/90 to-transparent px-5 pb-4 pt-14 font-display text-lg uppercase tracking-wide text-chalk transition-opacity duration-300 md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100">
                      {item.title}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      {shown < items.length && (
        <div className="mt-10 text-center">
          <Button variant="onLight" size="site" onClick={() => setShown((n) => n + BATCH)}>
            Show more
          </Button>
        </div>
      )}
      <Lightbox items={items} index={index} onIndexChange={setIndex} />
    </>
  );
}
