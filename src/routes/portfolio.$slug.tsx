import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { z } from "zod";

import { Gallery } from "@/components/site/gallery";
import { ProjectCard } from "@/components/site/sections";
import { Button } from "@/components/ui/button";
import { useSite } from "@/hooks/use-site";
import { getMedia, getSite } from "@/lib/site.functions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/portfolio/$slug")({
  validateSearch: z.object({ show: z.string().optional().catch(undefined) }),
  loader: async ({ params }) => {
    const [site, media] = await Promise.all([
      getSite(),
      getMedia({ data: { category: params.slug } }),
    ]);
    const category = site.categories.find((c) => c.slug === params.slug);
    if (!category) throw notFound();
    return { category, media };
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return {
        meta: [{ title: "Portfolio | Roumyaraj Chanda" }, { name: "robots", content: "noindex" }],
      };
    const { category } = loaderData;
    const title = `${category.title} | Roumyaraj Chanda`;
    const description = category.description || `${category.title} by Roumyaraj Chanda.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: CategoryPage,
  notFoundComponent: () => (
    <main className="shell py-32 text-center">
      <h1 className="display text-6xl">Gallery not found</h1>
      <Button asChild size="site" className="mt-8">
        <Link to="/portfolio">All galleries</Link>
      </Button>
    </main>
  ),
});

function CategoryPage() {
  const { category, media } = Route.useLoaderData();
  const { show } = Route.useSearch();
  const { categories, projects } = useSite();
  const position = categories.findIndex((c) => c.id === category.id);
  const previous = categories[(position - 1 + categories.length) % categories.length];
  const next = categories[(position + 1) % categories.length];
  const own = projects.filter((p) => p.category_id === category.id && p.published);
  const filters = [
    { key: undefined, label: "Everything" },
    { key: "photos", label: "Photographs" },
    { key: "films", label: "Films" },
  ] as const;
  const mixed = media.some((m) => m.kind === "video") && media.some((m) => m.kind === "photo");
  // A gallery holding only one kind has no filter to switch, so it always shows everything.
  const mode = mixed && (show === "photos" || show === "films") ? show : undefined;
  const items = media.filter((m) => !mode || m.kind === (mode === "films" ? "video" : "photo"));

  return (
    <main>
      <section className="relative isolate flex min-h-[70svh] items-end overflow-hidden bg-royal pb-10 pt-40 text-chalk lg:pb-14">
        {category.cover_url && (
          <img
            src={category.cover_url}
            alt=""
            fetchPriority="high"
            className="absolute inset-0 -z-20 size-full object-cover"
          />
        )}
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-ink/90 via-ink/30 to-ink/20" />
        <div className="shell">
          <p className="font-display text-2xl">{String(position + 1).padStart(2, "0")}</p>
          <h1 className="display mt-2 max-w-6xl text-6xl leading-[1.120] text-lime sm:text-7xl lg:text-9xl">
            {category.title}
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed">{category.description}</p>
        </div>
      </section>

      {own.length > 0 && (
        <section className="grain bg-paper py-14 lg:py-20">
          <div className="shell">
            <h2 className="display mb-8 text-4xl lg:text-5xl">Projects</h2>
            <div className="grid gap-x-8 gap-y-12 md:grid-cols-2">
              {own.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="bg-background py-14 lg:py-20">
        <div className="shell">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
            <h2 className="display text-4xl lg:text-5xl">The gallery</h2>
            {mixed && (
              <nav aria-label="Filter gallery" className="flex flex-wrap gap-2">
                {filters.map((filter) => (
                  <Link
                    key={filter.label}
                    to="/portfolio/$slug"
                    params={{ slug: category.slug }}
                    search={filter.key ? { show: filter.key } : {}}
                    resetScroll={false}
                    className={cn(
                      "inline-flex min-h-11 items-center border px-4 font-display text-sm uppercase tracking-wide transition-colors",
                      mode === filter.key
                        ? "border-royal bg-royal text-chalk"
                        : "border-ink/25 hover:border-royal hover:text-royal",
                    )}
                  >
                    {filter.label}
                  </Link>
                ))}
              </nav>
            )}
          </div>
          <Gallery
            key={`${category.id}-${mode ?? "all"}`}
            items={items}
            emptyText="New work is on its way to this gallery."
          />
        </div>
      </section>

      {previous && next && categories.length > 1 && (
        <nav aria-label="More galleries" className="grid text-chalk md:grid-cols-2">
          <Link
            to="/portfolio/$slug"
            params={{ slug: previous.slug }}
            className="group flex flex-col justify-between gap-8 bg-charcoal p-8 transition-colors hover:bg-ink lg:p-12"
          >
            <span className="flex items-center gap-3 text-sm">
              <ArrowLeft className="size-5 text-lime transition-transform group-hover:-translate-x-1" />{" "}
              Previous gallery
            </span>
            <span className="display text-3xl lg:text-5xl">{previous.title}</span>
          </Link>
          <Link
            to="/portfolio/$slug"
            params={{ slug: next.slug }}
            className="group flex flex-col justify-between gap-8 bg-royal p-8 transition-colors hover:bg-royal-deep md:items-end md:text-right lg:p-12"
          >
            <span className="flex items-center gap-3 text-sm">
              Next gallery{" "}
              <ArrowRight className="size-5 text-lime transition-transform group-hover:translate-x-1" />
            </span>
            <span className="display text-3xl lg:text-5xl">{next.title}</span>
          </Link>
        </nav>
      )}
    </main>
  );
}
