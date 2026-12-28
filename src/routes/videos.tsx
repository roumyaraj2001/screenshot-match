import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { z } from "zod";

import { Gallery } from "@/components/site/gallery";
import { PageBand } from "@/components/site/sections";
import { useSite } from "@/hooks/use-site";
import { getMedia } from "@/lib/site.functions";
import { cn } from "@/lib/utils";

const TITLE = "Videos | Wedding Films, Promos, Aftermovies & Music Videos";
const DESCRIPTION =
  "Watch wedding films, promotional videos, concert aftermovies and creative films by Roumyaraj Chanda.";

export const Route = createFileRoute("/videos")({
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
  component: Videos,
});

const chip =
  "inline-flex min-h-11 items-center border px-4 font-display text-sm uppercase tracking-wide transition-colors";

function Videos() {
  const all = Route.useLoaderData();
  const { category } = Route.useSearch();
  const { categories } = useSite();
  const active = categories.find((c) => c.slug === category);
  const items = useMemo(
    () => (active ? all.filter((v) => v.category_id === active.id) : all),
    [all, active],
  );
  const withVideos = categories.filter((c) => all.some((v) => v.category_id === c.id));
  const tone = (on: boolean) =>
    cn(
      chip,
      on ? "border-royal bg-royal text-chalk" : "border-ink/25 hover:border-royal hover:text-royal",
    );

  return (
    <main>
      <PageBand
        title="Videos"
        text="Press play. Wedding films, promos, aftermovies and creative work, all in one screening room."
      />
      <section className="bg-background py-12 lg:py-16">
        <div className="shell">
          <nav aria-label="Filter videos" className="mb-8 flex flex-wrap gap-2">
            <Link to="/videos" search={{}} className={tone(!active)}>
              All films
            </Link>
            {withVideos.map((c) => (
              <Link
                key={c.id}
                to="/videos"
                search={{ category: c.slug }}
                className={tone(active?.id === c.id)}
              >
                {c.title}
              </Link>
            ))}
          </nav>
          <Gallery
            key={active?.id ?? "all"}
            items={items}
            emptyText="New films are on their way."
          />
        </div>
      </section>
    </main>
  );
}
