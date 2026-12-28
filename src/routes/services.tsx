import { createFileRoute } from "@tanstack/react-router";

import { ContactSection } from "@/components/site/contact-section";
import { PageBand, Process, ServiceCards } from "@/components/site/sections";

const TITLE = "Services | Wedding Films, Promo Videos, Concerts & Portraits";
const DESCRIPTION =
  "Photography and film services by Roumyaraj Chanda: weddings, promotional videos, concerts, events, fashion portraits and music videos.";

export const Route = createFileRoute("/services")({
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
        title="Services"
        text="Visual stories. Unforgettable experiences. Six ways to work together, for a single day or a whole campaign."
      />
      <section className="bg-charcoal py-16 lg:py-24">
        <div className="shell">
          <h2 className="sr-only">What I offer</h2>
          <ServiceCards detailed />
        </div>
      </section>
      <Process />
      <ContactSection />
    </main>
  );
}
