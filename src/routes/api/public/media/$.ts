import { createFileRoute } from "@tanstack/react-router";

import { createPublicClient } from "@/lib/public-client.server";

/**
 * Sends a visitor to an uploaded photo or film. Files stay in private storage; only those that
 * belong to published portfolio content get a (temporary) address.
 */
export const Route = createFileRoute("/api/public/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? "";
        const notFound = () => new Response("Not found", { status: 404 });
        if (!/^[\w-]+\.[a-z0-9]{2,5}$/i.test(path)) return notFound();

        const { data: visible, error } = await createPublicClient().rpc("is_public_media", {
          _url: `/api/public/media/${path}`,
        });
        if (error) return new Response("Unavailable", { status: 503 });
        if (!visible) return notFound();

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const signed = await supabaseAdmin.storage.from("media").createSignedUrl(path, 6 * 3600);
        if (signed.error) return notFound();
        return new Response(null, {
          status: 302,
          headers: { Location: signed.data.signedUrl, "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
