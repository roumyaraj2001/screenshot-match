import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

/** Videos live under Portfolio; this keeps old links working. */
export const Route = createFileRoute("/videos")({
  validateSearch: z.object({ category: z.string().optional().catch(undefined) }),
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/portfolio", search, hash: "videos", statusCode: 301 });
  },
});
