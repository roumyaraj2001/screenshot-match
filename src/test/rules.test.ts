import { describe, expect, it } from "vitest";

import { enquirySchema } from "@/lib/enquiry";
import { embedUrl, whatsappLink } from "@/lib/links";

const valid = {
  name: "Asha Das",
  email: "asha@example.com",
  phone: "",
  projectType: "Concert coverage",
  eventDate: "",
  message: "A concert in March",
  website: "",
};

describe("site rules", () => {
  it("sends WhatsApp chats to the studio's Indian number", () => {
    expect(whatsappLink("6003185550")).toBe("https://wa.me/916003185550");
    expect(whatsappLink("+91 60031 85550")).toBe("https://wa.me/916003185550");
  });

  it("accepts an enquiry without a phone or date, and rejects a bad email", () => {
    expect(enquirySchema.safeParse(valid).success).toBe(true);
    expect(enquirySchema.safeParse({ ...valid, email: "asha" }).success).toBe(false);
  });

  it("plays YouTube and Vimeo links but refuses other sites", () => {
    expect(embedUrl("https://youtu.be/dQw4w9WgXcQ")).toContain("/embed/dQw4w9WgXcQ");
    expect(embedUrl("https://www.youtube.com/shorts/dQw4w9WgXcQ")).toContain("/embed/dQw4w9WgXcQ");
    expect(embedUrl("https://vimeo.com/76979871")).toContain("/video/76979871");
    expect(embedUrl("https://example.com/watch?v=dQw4w9WgXcQ")).toBeNull();
  });
});
