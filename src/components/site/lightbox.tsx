import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import type { MediaItem } from "@/lib/site.functions";
import { embedUrl } from "@/lib/links";

export type LightboxItem = Pick<
  MediaItem,
  "id" | "kind" | "title" | "description" | "url" | "poster_url"
>;

interface LightboxProps {
  items: LightboxItem[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
}

/** Full-screen photo viewer and film player with previous and next. */
export function Lightbox({ items, index, onIndexChange }: LightboxProps) {
  const touchX = useRef<number | null>(null);
  const item = index === null ? undefined : items[index];
  const step = (by: number) => {
    if (index === null || items.length < 2) return;
    onIndexChange((index + by + items.length) % items.length);
  };

  useEffect(() => {
    if (index === null) return;
    for (const by of [1, -1]) {
      const next = items[(index + by + items.length) % items.length];
      if (next?.kind === "photo") new Image().src = next.url;
    }
  }, [index, items]);

  const embed = item?.kind === "video" ? embedUrl(item.url) : null;

  return (
    <DialogPrimitive.Root
      open={item !== undefined}
      onOpenChange={(open) => !open && onIndexChange(null)}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-ink data-[state=open]:animate-in data-[state=open]:fade-in" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 grid grid-rows-[auto_minmax(0,1fr)_auto] text-chalk outline-hidden"
          onKeyDown={(event) => {
            if (event.target instanceof HTMLVideoElement) return;
            if (event.key === "ArrowRight") step(1);
            if (event.key === "ArrowLeft") step(-1);
          }}
          onTouchStart={(event) => {
            touchX.current =
              event.touches.length === 1 ? (event.touches[0]?.clientX ?? null) : null;
          }}
          onTouchEnd={(event) => {
            const start = touchX.current;
            const end = event.changedTouches[0]?.clientX;
            touchX.current = null;
            if (start === null || end === undefined || item?.kind === "video") return;
            if (Math.abs(end - start) > 60) step(end < start ? 1 : -1);
          }}
        >
          <div className="flex items-center justify-between px-4 py-3 sm:px-6">
            <p className="font-display text-sm tracking-wide text-lime" aria-live="polite">
              {index !== null ? `${index + 1} / ${items.length}` : ""}
            </p>
            <DialogPrimitive.Close asChild>
              <Button
                variant="onDark"
                size="icon"
                className="size-11 rounded-none"
                aria-label="Close"
              >
                <X />
              </Button>
            </DialogPrimitive.Close>
          </div>
          <div className="flex min-h-0 items-center justify-center px-4 sm:px-20">
            {item?.kind === "photo" && (
              <img
                key={item.id}
                src={item.url}
                alt={item.title || "Portfolio photograph"}
                className="max-h-full max-w-full object-contain animate-in fade-in duration-300"
              />
            )}
            {item?.kind === "video" &&
              (embed ? (
                <iframe
                  key={item.id}
                  src={embed}
                  title={item.title || "Film"}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  className="aspect-video max-h-full w-full max-w-6xl"
                />
              ) : (
                <video
                  key={item.id}
                  src={item.url}
                  {...(item.poster_url ? { poster: item.poster_url } : {})}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-full max-w-full"
                />
              ))}
          </div>
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 px-4 py-4 sm:px-6">
            <Button
              variant="onDark"
              size="icon"
              className="size-11 rounded-none"
              aria-label="Previous"
              disabled={items.length < 2}
              onClick={() => step(-1)}
            >
              <ChevronLeft />
            </Button>
            <div className="min-w-0 text-center">
              <DialogPrimitive.Title className="font-display text-lg uppercase tracking-wide">
                {item?.title || (item?.kind === "video" ? "Film" : "Photograph")}
              </DialogPrimitive.Title>
              {item?.description && (
                <p className="mx-auto mt-1 line-clamp-3 max-w-2xl text-sm text-chalk/80">
                  {item.description}
                </p>
              )}
            </div>
            <Button
              variant="onDark"
              size="icon"
              className="size-11 rounded-none"
              aria-label="Next"
              disabled={items.length < 2}
              onClick={() => step(1)}
            >
              <ChevronRight />
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
