import { createFileRoute } from "@tanstack/react-router";

import { ContactSection } from "@/components/site/contact-section";
import { AboutSection, Process, Testimonials } from "@/components/site/sections";

const TITLE = "About Roumyaraj Chanda | Photographer & Videographer";
const DESCRIPTION =
  "Meet Roumyaraj Chanda, a photographer and videographer telling the stories of weddings, concerts, brands and people.";

export const Route = createFileRoute("/about")({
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
      <AboutSection page />
      <Process />
      <Testimonials />
      <ContactSection />
    </main>
  );
}
