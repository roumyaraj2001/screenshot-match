import { notifyOwner } from "@lovable.dev/email-js";
import { createServerFn } from "@tanstack/react-start";

import { enquirySchema } from "./enquiry";

export const sendEnquiry = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => enquirySchema.parse(input))
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("enquiries").insert({
      id,
      name: data.name,
      email: data.email,
      phone: data.phone,
      project_type: data.projectType,
      event_date: data.eventDate || null,
      message: data.message,
    });
    if (error) {
      console.error("Enquiry could not be stored", error.message);
      return { ok: false };
    }
    // A filled hidden field means a bot: stored, not emailed.
    if (data.website) return { ok: true };

    const apiKey = process.env["LOVABLE_API_KEY"];
    const result = await notifyOwner(
      {
        subject: "New enquiry from your portfolio website",
        text: [
          `Name: ${data.name}`,
          `Email: ${data.email}`,
          `Phone: ${data.phone || "Not given"}`,
          `Project: ${data.projectType}`,
          `Date: ${data.eventDate || "Not given"}`,
          "",
          data.message,
        ].join("\n"),
        replyTo: data.email,
      },
      { apiKey, idempotencyKey: `enquiry-${id}` },
    );
    console.log("owner notification", JSON.stringify(result));
    return { ok: true };
  });
