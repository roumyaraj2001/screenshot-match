import { createFileRoute } from "@tanstack/react-router";

import { ContactSection } from "@/components/site/contact-section";
import {
  AboutSection,
  FeaturedProjects,
  Hero,
  pickShowreel,
  PortfolioSection,
  Process,
  Services,
  Testimonials,
  Ticker,
} from "@/components/site/sections";
import { useSite } from "@/hooks/use-site";
import { getMedia } from "@/lib/site.functions";

const TITLE = "Roumyaraj Chanda | Wedding, Concert & Brand Photography and Films";
const DESCRIPTION =
  "Photographer and videographer Roumyaraj Chanda creates wedding films, concert photography, promotional videos, portraits and music videos.";

export const Route = createFileRoute("/")({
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
  component: Home,
});

function Home() {
  const { settings } = useSite();
  const videos = Route.useLoaderData();
  return (
    <main>
      <Hero showreel={pickShowreel(videos, settings?.showreel_url)} />
      <Ticker />
      <Services />
      <PortfolioSection />
      <AboutSection />
      <Process />
      <FeaturedProjects />
      <Testimonials />
      <ContactSection />
    </main>
  );
}
