import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { Gallery } from "@/components/site/gallery";
import { Button } from "@/components/ui/button";
import { useSite } from "@/hooks/use-site";
import { getMedia, getSite } from "@/lib/site.functions";

export const Route = createFileRoute("/work/$slug")({
  loader: async ({ params }) => {
    const [site, media] = await Promise.all([
      getSite(),
      getMedia({ data: { project: params.slug } }),
    ]);
    const project = site.projects.find((p) => p.slug === params.slug);
    if (!project) throw notFound();
    return {
      project,
      category: site.categories.find((c) => c.id === project.category_id) ?? null,
      media,
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return {
        meta: [{ title: "Project | Roumyaraj Chanda" }, { name: "robots", content: "noindex" }],
      };
    const title = `${loaderData.project.title} | Roumyaraj Chanda`;
    const description =
      loaderData.project.description ||
      `${loaderData.project.title}, a project by Roumyaraj Chanda.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProjectPage,
  notFoundComponent: () => (
    <main className="shell py-32 text-center">
      <h1 className="display text-6xl">Project not found</h1>
      <Button asChild size="site" className="mt-8">
        <Link to="/portfolio">See the portfolio</Link>
      </Button>
    </main>
  ),
});

function ProjectPage() {
  const { project, category, media } = Route.useLoaderData();
  const { projects } = useSite();
  const visible = projects.filter((p) => p.published);
  const position = visible.findIndex((p) => p.id === project.id);
  const next = visible.length > 1 ? visible[(position + 1) % visible.length] : undefined;

  return (
    <main>
      <section className="bg-royal text-chalk">
        <div className="shell grid items-end gap-8 pb-10 pt-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:pt-16">
          <div>
            {category && (
              <Link
                to="/portfolio/$slug"
                params={{ slug: category.slug }}
                className="inline-flex min-h-11 items-center gap-2 text-sm hover:text-lime"
              >
                <ArrowLeft className="size-4 text-lime" /> {category.title}
              </Link>
            )}
            <h1 className="display mt-3 text-6xl leading-[1.120] text-lime sm:text-7xl lg:text-8xl">
              {project.title}
            </h1>
          </div>
          <div>
            <p className="font-display text-xl">{project.year}</p>
            <p className="mt-2 leading-relaxed text-chalk/90">{project.description}</p>
          </div>
        </div>
        {project.cover_url && (
          <div className="bg-linear-to-b from-royal from-50% to-background to-50%">
            <div className="shell">
              <img
                src={project.cover_url}
                alt={`Cover photograph for ${project.title}`}
                fetchPriority="high"
                className="aspect-[4/3] w-full object-cover lg:aspect-[21/9]"
              />
            </div>
          </div>
        )}
      </section>
      <section className="bg-background py-12 lg:py-16">
        <div className="shell">
          <h2 className="sr-only">Photographs and films</h2>
          <Gallery
            key={project.id}
            items={media}
            emptyText="Photographs and films from this project are on their way."
          />
        </div>
      </section>
      {next && (
        <Link
          to="/work/$slug"
          params={{ slug: next.slug }}
          className="group block bg-charcoal text-chalk transition-colors hover:bg-ink"
        >
          <span className="shell flex flex-wrap items-center justify-between gap-6 py-12 lg:py-16">
            <span>
              <span className="text-sm">Next project</span>
              <span className="display mt-2 block text-4xl lg:text-6xl">{next.title}</span>
            </span>
            <span className="grid size-16 place-items-center rounded-full bg-lime text-ink transition-transform group-hover:translate-x-2">
              <ArrowRight className="size-7" aria-hidden="true" />
            </span>
          </span>
        </Link>
      )}
    </main>
  );
}
