import { createFileRoute, Link } from "@tanstack/react-router";
import { Camera, Play } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import { z } from "zod";

import { Gallery } from "@/components/site/gallery";
import { FeaturedProjects, PageBand } from "@/components/site/sections";
import { Button } from "@/components/ui/button";
import { useSite } from "@/hooks/use-site";
import { photoLabel, videoLabel } from "@/lib/category-labels";
import { embedUrl, youtubeThumbnail } from "@/lib/links";
import { getMedia, type Category, type MediaItem } from "@/lib/site.functions";
import { cn } from "@/lib/utils";

const EXTRA_PORTFOLIO_VIDEOS = [
  {
    id: "local-video-41TRZ0xMSmg",
    categorySlug: "weddings",
    title: "Sneha & Deep | Cinematic Wedding Film 2026 | Cosmic Production",
    url: "https://youtu.be/41TRZ0xMSmg?si=5saquV3daGKg1acn",
    posterUrl: "https://i.ytimg.com/vi/41TRZ0xMSmg/maxresdefault.jpg",
    createdAt: "2026-12-29T00:00:00Z",
  },
] as const;

function withExtraVideos(media: MediaItem[], categories: Category[]): MediaItem[] {
  const existingEmbeds = new Set(
    media.map((m) => (m.kind === "video" ? embedUrl(m.url) : null)).filter(Boolean),
  );
  const extras: MediaItem[] = [];
  for (const video of EXTRA_PORTFOLIO_VIDEOS) {
    const embed = embedUrl(video.url);
    if (embed && existingEmbeds.has(embed)) continue;
    const category = categories.find((c) => c.slug === video.categorySlug);
    if (!category) continue;
    extras.push({
      id: video.id,
      category_id: category.id,
      project_id: null,
      kind: "video",
      title: video.title,
      description: "",
      url: video.url,
      thumb_url: null,
      poster_url: video.posterUrl ?? youtubeThumbnail(video.url),
      width: 1280,
      height: 720,
      sort_order: -1,
      created_at: video.createdAt,
    });
  }
  return extras.length > 0 ? [...extras, ...media] : media;
}

const TITLE = "Portfolio | Photos & Videos by Roumyaraj Chanda";
const DESCRIPTION =
  "Explore photo galleries and watch films from weddings, promotions, concerts, events, fashion and music videos by Roumyaraj Chanda.";

export const Route = createFileRoute("/portfolio/")({
  // `photos` picks the photo tab, `category` the video tab.
  validateSearch: z.object({
    photos: z.string().optional().catch(undefined),
    category: z.string().optional().catch(undefined),
  }),
  loader: () => getMedia({ data: {} }),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const media = Route.useLoaderData();
  const { photos, category } = Route.useSearch();
  return (
    <main>
      <PageBand
        title="My creative portfolio"
        text="A collection of moments, emotions, celebrations and visual stories."
      >
        <nav aria-label="Portfolio sections" className="mt-8 flex flex-wrap gap-3">
          <Button asChild variant="lime" size="site">
            <Link to="/portfolio" hash="photos">
              <Camera /> Photos
            </Link>
          </Button>
          <Button asChild variant="onDark" size="site">
            <Link to="/portfolio" hash="videos">
              <Play /> Videos
            </Link>
          </Button>
        </nav>
      </PageBand>
      <MediaSection kind="photo" media={media} selected={photos} />
      <MediaSection kind="video" media={media} selected={category} />
      <FeaturedProjects />
    </main>
  );
}

function MediaSection({
  kind,
  media,
  selected,
}: {
  kind: MediaItem["kind"];
  media: MediaItem[];
  selected: string | undefined;
}) {
  const { categories } = useSite();
  const photo = kind === "photo";
  const name = photo ? "photos" : "videos";
  const param = photo ? "photos" : "category";
  const all = useMemo(() => {
    const source = kind === "video" ? withExtraVideos(media, categories) : media;
    return source.filter((m) => m.kind === kind);
  }, [media, categories, kind]);
  const active = categories.find((c) => c.slug === selected);
  const items = useMemo(
    () => (active ? all.filter((m) => m.category_id === active.id) : all),
    [all, active],
  );
  const tabs = [
    { slug: undefined, label: `All ${name}` },
    ...categories
      .filter((c) => all.some((m) => m.category_id === c.id))
      .map((c) => ({ slug: c.slug, label: photo ? photoLabel(c.title) : videoLabel(c.title) })),
  ];

  // On phones the tabs are one swipeable row: keep the chosen one in sight.
  const row = useRef<HTMLElement>(null);
  useEffect(() => {
    const tab = row.current?.querySelector<HTMLElement>("[data-selected=true]");
    if (!row.current || !tab) return;
    const offset = tab.getBoundingClientRect().left - row.current.getBoundingClientRect().left;
    row.current.scrollBy({ left: offset - 20 });
  }, [active?.slug]);

  return (
    <section
      id={name}
      className={cn(
        "scroll-mt-20 py-12 text-ink md:py-14 lg:py-20",
        photo ? "bg-background" : "grain bg-paper",
      )}
    >
      <div className="shell">
        <h2 className="display mb-6 text-5xl md:mb-8 lg:text-7xl">{photo ? "Photos" : "Videos"}</h2>
        <nav
          ref={row}
          aria-label={`Filter ${name}`}
          className="-mx-5 mb-6 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] md:mx-0 md:mb-8 md:flex-wrap md:overflow-visible md:px-0"
        >
          {tabs.map((tab) => {
            const on = active?.slug === tab.slug;
            return (
              <Link
                key={tab.slug ?? "all"}
                to="/portfolio"
                search={(prev) => ({ ...prev, [param]: tab.slug })}
                activeOptions={{ exact: true, includeSearch: true }}
                resetScroll={false}
                data-selected={on}
                className={cn(
                  "inline-flex min-h-11 shrink-0 items-center whitespace-nowrap border px-4 font-display text-sm uppercase tracking-wide transition-colors",
                  on
                    ? "border-royal bg-royal text-chalk"
                    : "border-ink/25 hover:border-royal hover:text-royal",
                )}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
        <Gallery
          key={active?.id ?? "all"}
          items={items}
          dense={photo}
          emptyText={`New ${name} are on their way.`}
        />
      </div>
    </section>
  );
}
