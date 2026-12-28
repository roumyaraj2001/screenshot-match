import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ExternalLink, LogOut } from "lucide-react";
import { useState, type FormEvent } from "react";
import { z } from "zod";

import { StudioMark } from "@/components/site/marks";
import {
  CategoriesPanel,
  SettingsPanel,
  TestimonialsPanel,
} from "@/components/studio/content-panels";
import { EnquiriesPanel } from "@/components/studio/enquiries-panel";
import { MediaPanel } from "@/components/studio/media-panel";
import { ProjectsPanel } from "@/components/studio/projects-panel";
import { ListState, StudioField } from "@/components/studio/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

const TABS = [
  { key: "media", label: "Photos & videos", Panel: MediaPanel },
  { key: "projects", label: "Projects", Panel: ProjectsPanel },
  { key: "categories", label: "Categories", Panel: CategoriesPanel },
  { key: "enquiries", label: "Enquiries", Panel: EnquiriesPanel },
  { key: "testimonials", label: "Testimonials", Panel: TestimonialsPanel },
  { key: "settings", label: "Site details", Panel: SettingsPanel },
] as const;

export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: z.object({ tab: z.string().optional().catch(undefined) }),
  head: () => ({
    meta: [
      { title: "Studio manager | Roumyaraj Chanda" },
      {
        name: "description",
        content: "Manage portfolio photographs, films, projects and enquiries.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Studio,
});

function Studio() {
  const { user } = Route.useRouteContext();
  const { tab } = Route.useSearch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const owner = useQuery({
    queryKey: ["studio", "owner", user.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("id")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();
      if (error) throw error;
      return data !== null;
    },
  });
  const active = TABS.find((t) => t.key === tab) ?? TABS[0];

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="bg-charcoal text-chalk">
        <div className="shell flex min-h-20 flex-wrap items-center justify-between gap-4 py-3">
          <div className="flex items-center gap-3">
            <StudioMark />
            <h1 className="font-display text-xl uppercase tracking-wide">Studio manager</h1>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="onDark">
              <Link to="/">
                <ExternalLink /> View website
              </Link>
            </Button>
            <Button variant="onDark" onClick={() => void signOut()}>
              <LogOut /> Sign out
            </Button>
          </div>
        </div>
        {owner.data && (
          <nav aria-label="Studio" className="overflow-x-auto bg-royal">
            <div className="shell flex">
              {TABS.map((t) => (
                <Link
                  key={t.key}
                  to="/admin"
                  search={{ tab: t.key }}
                  activeOptions={{ exact: true, includeSearch: true }}
                  data-current={t.key === active.key}
                  className="flex min-h-12 items-center whitespace-nowrap px-4 font-display text-sm uppercase tracking-wide hover:text-lime data-[current=true]:bg-lime data-[current=true]:text-ink"
                >
                  {t.label}
                </Link>
              ))}
            </div>
          </nav>
        )}
      </header>
      <main className="shell py-10">
        {owner.data ? (
          <active.Panel key={active.key} />
        ) : owner.data === false ? (
          <ClaimForm />
        ) : (
          <ListState loading={owner.isPending} error={owner.isError} empty={null} />
        )}
      </main>
    </div>
  );
}

function ClaimForm() {
  const queryClient = useQueryClient();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    const { data, error: failure } = await supabase.rpc("claim_studio_ownership", { _code: code });
    setBusy(false);
    if (failure) return setError("The code could not be checked. Please try again.");
    if (!data) return setError("That code is not valid or has already been used.");
    await queryClient.invalidateQueries({ queryKey: ["studio"] });
  }

  return (
    <form onSubmit={submit} className="mx-auto my-10 grid max-w-md gap-5 bg-background p-8">
      <h2 className="display text-4xl">Unlock your studio</h2>
      <p className="text-sm text-muted-foreground">
        Enter your one-time setup code to make this account the owner. You only do this once.
      </p>
      <StudioField id="setup-code" label="Setup code">
        <Input
          id="setup-code"
          required
          autoComplete="off"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
      </StudioField>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" disabled={busy}>
        Unlock
      </Button>
    </form>
  );
}
