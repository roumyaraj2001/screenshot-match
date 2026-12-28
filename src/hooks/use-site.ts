import { getRouteApi } from "@tanstack/react-router";

const rootApi = getRouteApi("__root__");

/** Categories, projects, testimonials and settings loaded once for the whole site. */
export function useSite() {
  return rootApi.useLoaderData();
}
