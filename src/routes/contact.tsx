import { createFileRoute } from "@tanstack/react-router";

import { ContactSection } from "@/components/site/contact-section";

const TITLE = "Contact Roumyaraj Chanda | Book a Photographer or Videographer";
const DESCRIPTION =
  "Tell Roumyaraj Chanda about your wedding, event, brand campaign or creative project, by form or on WhatsApp.";

export const Route = createFileRoute("/contact")({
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
      <ContactSection page />
    </main>
  );
}
