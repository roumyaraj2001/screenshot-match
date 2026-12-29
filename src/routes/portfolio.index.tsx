import { createFileRoute, Link } from "@tanstack/react-router";
import { Camera, Play } from "lucide-react";
import { useMemo } from "react";
import { z } from "zod";

import { Gallery } from "@/components/site/gallery";
import { CategoryGrid, FeaturedProjects, PageBand } from "@/components/site/sections";
import { Button } from "@/components/ui/button";
import { useSite } from "@/hooks/use-site";
import { getMedia } from "@/lib/site.functions";
import { cn } from "@/lib/utils";

const TITLE = "Portfolio | Photos & Videos by Roumyaraj Chanda";
const DESCRIPTION =
  "Explore photo galleries and watch films from weddings, promotions, concerts, events, fashion and music videos by Roumyaraj Chanda.";

export const Route = createFileRoute("/portfolio/")({
  validateSearch: z.object({ category: z.string().optional().catch(undefined) }),
  loader: () => getMedia({ data: { videosOnly: true } }),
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
      <section id="photos" className="scroll-mt-20 bg-background py-14 lg:py-20">
        <div className="shell">
          <h2 className="display mb-10 text-5xl text-ink lg:text-7xl">Photos</h2>
          <CategoryGrid photosOnly />
        </div>
      </section>
      <VideosSection />
      <FeaturedProjects />
    </main>
  );
}

function VideosSection() {
  const all = Route.useLoaderData();
  const { category } = Route.useSearch();
  const { categories } = useSite();
  const active = categories.find((c) => c.slug === category);
  const items = useMemo(
    () => (active ? all.filter((v) => v.category_id === active.id) : all),
    [all, active],
  );
  const withVideos = categories.filter((c) => all.some((v) => v.category_id === c.id));
  const chip = (on: boolean) =>
    cn(
      "inline-flex min-h-11 items-center border px-4 font-display text-sm uppercase tracking-wide transition-colors",
      on ? "border-royal bg-royal text-chalk" : "border-ink/25 hover:border-royal hover:text-royal",
    );

  return (
    <section id="videos" className="grain scroll-mt-20 bg-paper py-14 text-ink lg:py-20">
      <div className="shell">
        <h2 className="display mb-8 text-5xl lg:text-7xl">Videos</h2>
        <nav aria-label="Filter videos" className="mb-8 flex flex-wrap gap-2">
          <Link to="/portfolio" search={{}} resetScroll={false} className={chip(!active)}>
            All videos
          </Link>
          {withVideos.map((c) => (
            <Link
              key={c.id}
              to="/portfolio"
              search={{ category: c.slug }}
              resetScroll={false}
              className={chip(active?.id === c.id)}
            >
              {c.title}
            </Link>
          ))}
        </nav>
        <Gallery key={active?.id ?? "all"} items={items} emptyText="New videos are on their way." />
      </div>
    </section>
  );
}
