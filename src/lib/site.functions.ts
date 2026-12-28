import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { Tables } from "@/integrations/supabase/types";
import { createPublicClient } from "./public-client.server";

export type Category = Tables<"categories">;
export type Project = Tables<"projects">;
export type MediaItem = Tables<"media_items">;
export type Testimonial = Tables<"testimonials">;
export type SiteSettings = Tables<"site_settings">;

export const getSite = createServerFn({ method: "GET" }).handler(async () => {
  const db = createPublicClient();
  const [categories, projects, testimonials, settings] = await Promise.all([
    db.from("categories").select("*").order("sort_order").order("id"),
    db.from("projects").select("*").order("sort_order").order("id"),
    db.from("testimonials").select("*").order("sort_order").order("id"),
    db.from("site_settings").select("*").eq("id", 1).maybeSingle(),
  ]);
  for (const result of [categories, projects, testimonials, settings]) {
    if (result.error) {
      console.error("Site content could not be read", result.error.message);
      throw new Error("The site's content could not be loaded");
    }
  }
  return {
    categories: categories.data ?? [],
    projects: projects.data ?? [],
    testimonials: testimonials.data ?? [],
    settings: settings.data,
  };
});

const PAGE = 500;

/** Photos and films a visitor may see, filtered to one category, one project or films only. */
export const getMedia = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) =>
    z
      .object({
        category: z.string().optional(),
        project: z.string().optional(),
        videosOnly: z.boolean().optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }): Promise<MediaItem[]> => {
    const db = createPublicClient();
    let categoryId: string | undefined;
    let projectId: string | undefined;
    if (data.category !== undefined) {
      const found = await db
        .from("categories")
        .select("id")
        .eq("slug", data.category)
        .maybeSingle();
      if (!found.data) return [];
      categoryId = found.data.id;
    }
    if (data.project !== undefined) {
      const found = await db.from("projects").select("id").eq("slug", data.project).maybeSingle();
      if (!found.data) return [];
      projectId = found.data.id;
    }

    const all: MediaItem[] = [];
    for (;;) {
      let query = db
        .from("media_items")
        .select("*")
        .order("sort_order")
        .order("created_at", { ascending: false })
        .order("id")
        .range(all.length, all.length + PAGE - 1);
      if (categoryId) query = query.eq("category_id", categoryId);
      if (projectId) query = query.eq("project_id", projectId);
      if (data.videosOnly) query = query.eq("kind", "video");
      const { data: rows, error } = await query;
      if (error) {
        console.error("Gallery could not be read", error.message);
        throw new Error("This gallery could not be loaded");
      }
      all.push(...rows);
      if (rows.length === 0) return all;
    }
  });
