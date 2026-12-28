import { createFileRoute } from "@tanstack/react-router";

import { CategoryGrid, FeaturedProjects, PageBand } from "@/components/site/sections";

const TITLE = "Portfolio | Weddings, Concerts, Events, Fashion & Films";
const DESCRIPTION =
  "Explore separate galleries of wedding, promotional, concert, event, fashion and music video work by Roumyaraj Chanda.";

export const Route = createFileRoute("/portfolio/")({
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
      />
      <section className="bg-background py-12 lg:py-16">
        <div className="shell">
          <h2 className="sr-only">Categories</h2>
          <CategoryGrid />
        </div>
      </section>
      <FeaturedProjects />
    </main>
  );
}
