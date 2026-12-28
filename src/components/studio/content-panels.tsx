import { useQuery } from "@tanstack/react-query";
import { LoaderCircle, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { safeExternalUrl, whatsappLink } from "@/lib/links";
import type { Category, SiteSettings, Testimonial } from "@/lib/site.functions";
import { discardFiles } from "@/lib/studio-upload";
import {
  ConfirmDelete,
  failed,
  ImageField,
  ListState,
  PanelTitle,
  StudioField,
  useCategories,
  useRefresh,
} from "./shared";

function SaveButton({ saving, children = "Save changes" }: { saving: boolean; children?: string }) {
  return (
    <Button type="submit" disabled={saving} className="justify-self-start">
      {saving && <LoaderCircle className="animate-spin" />} {children}
    </Button>
  );
}

export function CategoriesPanel() {
  const categories = useCategories();
  return (
    <section>
      <PanelTitle
        title="Categories & covers"
        text="Change each category's cover and words, and the matching service card."
      />
      <ListState loading={categories.isPending} error={categories.isError} empty={null} />
      <div className="grid gap-6">
        {categories.data?.map((category) => (
          <CategoryForm key={category.id} category={category} />
        ))}
      </div>
    </section>
  );
}

function CategoryForm({ category }: { category: Category }) {
  const refresh = useRefresh();
  const [draft, setDraft] = useState(category);
  const [points, setPoints] = useState(category.service_points.join("\n"));
  const [saving, setSaving] = useState(false);
  const patch = (values: Partial<Category>) => setDraft((d) => ({ ...d, ...values }));
  const id = (name: string) => `${category.slug}-${name}`;

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    const { error } = await supabase
      .from("categories")
      .update({
        title: draft.title.trim(),
        description: draft.description.trim(),
        cover_url: draft.cover_url,
        service_title: draft.service_title.trim(),
        service_blurb: draft.service_blurb.trim(),
        service_points: points
          .split("\n")
          .map((p) => p.trim())
          .filter(Boolean),
        service_image_url: draft.service_image_url,
      })
      .eq("id", category.id);
    setSaving(false);
    if (error) return failed("The category was not saved.");
    await discardFiles([category.cover_url, category.service_image_url]);
    toast.success(`${draft.title} saved`);
    await refresh();
  }

  return (
    <form
      onSubmit={save}
      className="grid gap-6 bg-background p-5 lg:grid-cols-[14rem_14rem_minmax(0,1fr)]"
    >
      <ImageField
        label="Category cover"
        value={draft.cover_url}
        onChange={(cover_url) => patch({ cover_url })}
      />
      <ImageField
        label="Service card photo"
        value={draft.service_image_url}
        onChange={(service_image_url) => patch({ service_image_url })}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <StudioField id={id("title")} label="Category name">
          <Input
            id={id("title")}
            required
            value={draft.title}
            onChange={(e) => patch({ title: e.target.value })}
          />
        </StudioField>
        <StudioField id={id("service")} label="Service name">
          <Input
            id={id("service")}
            required
            value={draft.service_title}
            onChange={(e) => patch({ service_title: e.target.value })}
          />
        </StudioField>
        <StudioField id={id("description")} label="Category description">
          <Textarea
            id={id("description")}
            rows={3}
            value={draft.description}
            onChange={(e) => patch({ description: e.target.value })}
          />
        </StudioField>
        <StudioField id={id("blurb")} label="Service description">
          <Textarea
            id={id("blurb")}
            rows={3}
            value={draft.service_blurb}
            onChange={(e) => patch({ service_blurb: e.target.value })}
          />
        </StudioField>
        <div className="sm:col-span-2">
          <StudioField id={id("points")} label="What the service includes" hint="One per line">
            <Textarea
              id={id("points")}
              rows={4}
              value={points}
              onChange={(e) => setPoints(e.target.value)}
            />
          </StudioField>
        </div>
        <SaveButton saving={saving} />
      </div>
    </form>
  );
}

export function TestimonialsPanel() {
  const refresh = useRefresh();
  const list = useQuery({
    queryKey: ["studio", "testimonials"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("testimonials")
        .select("*")
        .order("sort_order")
        .order("id");
      if (error) throw error;
      return data;
    },
  });
  const [adding, setAdding] = useState(false);
  const rows = list.data ?? [];

  return (
    <section>
      <PanelTitle
        title="Testimonials"
        text="Reviews marked as samples carry a small label on your website. Saving your client's real words removes it."
        action={
          <Button onClick={() => setAdding(true)} disabled={adding}>
            <Plus /> New testimonial
          </Button>
        }
      />
      <ListState
        loading={list.isPending}
        error={list.isError}
        empty={
          list.isSuccess && rows.length === 0 && !adding
            ? "No testimonials yet. The section stays hidden until you add one."
            : null
        }
      />
      <div className="grid gap-6">
        {adding && (
          <TestimonialForm
            testimonial={null}
            position={Math.min(0, ...rows.map((r) => r.sort_order)) - 1}
            onDone={async () => {
              setAdding(false);
              await refresh();
            }}
          />
        )}
        {rows.map((row) => (
          <TestimonialForm
            key={row.id}
            testimonial={row}
            position={row.sort_order}
            onDone={refresh}
          />
        ))}
      </div>
    </section>
  );
}

function TestimonialForm({
  testimonial,
  position,
  onDone,
}: {
  testimonial: Testimonial | null;
  position: number;
  onDone: () => Promise<void>;
}) {
  const [draft, setDraft] = useState({
    name: testimonial?.name ?? "",
    project_category: testimonial?.project_category ?? "",
    quote: testimonial?.quote ?? "",
    photo_url: testimonial?.photo_url ?? "",
  });
  const [saving, setSaving] = useState(false);
  const id = (name: string) => `testimonial-${testimonial?.id ?? "new"}-${name}`;
  const patch = (values: Partial<typeof draft>) => setDraft((d) => ({ ...d, ...values }));

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    const quote = draft.quote.trim();
    const name = draft.name.trim();
    const isSample =
      !!testimonial?.is_sample && (testimonial.quote === quote || testimonial.name === name);
    const values = {
      ...draft,
      name,
      quote,
      project_category: draft.project_category.trim(),
      is_sample: isSample,
      sort_order: position,
    };
    const { error } = testimonial
      ? await supabase.from("testimonials").update(values).eq("id", testimonial.id)
      : await supabase.from("testimonials").insert(values);
    setSaving(false);
    if (error) return failed("The testimonial was not saved.");
    if (testimonial) await discardFiles([testimonial.photo_url]);
    toast.success(
      "Testimonial saved",
      isSample
        ? { description: "Change both the name and the words to remove the sample label." }
        : {},
    );
    await onDone();
  }
  async function remove() {
    if (!testimonial) return onDone();
    const { error } = await supabase.from("testimonials").delete().eq("id", testimonial.id);
    if (error) return failed("The testimonial was not deleted.");
    await discardFiles([testimonial.photo_url]);
    await onDone();
  }

  return (
    <form
      onSubmit={save}
      className="grid gap-6 bg-background p-5 sm:grid-cols-[11rem_minmax(0,1fr)]"
    >
      <ImageField
        label="Client photo"
        value={draft.photo_url}
        onChange={(photo_url) => patch({ photo_url })}
        className="aspect-square"
      />
      <div className="grid content-start gap-4">
        {testimonial?.is_sample && (
          <p className="justify-self-start bg-lime px-2 py-1 text-xs text-ink">Sample review</p>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <StudioField id={id("name")} label="Client name">
            <Input
              id={id("name")}
              required
              value={draft.name}
              onChange={(e) => patch({ name: e.target.value })}
            />
          </StudioField>
          <StudioField id={id("category")} label="Project type">
            <Input
              id={id("category")}
              value={draft.project_category}
              onChange={(e) => patch({ project_category: e.target.value })}
            />
          </StudioField>
        </div>
        <StudioField id={id("quote")} label="What they said">
          <Textarea
            id={id("quote")}
            required
            rows={3}
            value={draft.quote}
            onChange={(e) => patch({ quote: e.target.value })}
          />
        </StudioField>
        <div className="flex gap-2">
          <SaveButton saving={saving}>Save</SaveButton>
          {testimonial ? (
            <ConfirmDelete
              title="Delete this testimonial?"
              text="It will disappear from your website."
              onConfirm={() => void remove()}
            >
              <Button type="button" variant="ghost">
                <Trash2 /> Delete
              </Button>
            </ConfirmDelete>
          ) : (
            <Button type="button" variant="ghost" onClick={() => void onDone()}>
              Cancel
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}

export function SettingsPanel() {
  const query = useQuery({
    queryKey: ["studio", "settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).single();
      if (error) throw error;
      return data;
    },
  });
  return (
    <section>
      <PanelTitle
        title="Site details"
        text="Your portraits, introduction, numbers and contact links."
      />
      <ListState loading={query.isPending} error={query.isError} empty={null} />
      {query.data && <SettingsForm settings={query.data} />}
    </section>
  );
}

const LINKS = [
  { key: "instagram_url", label: "Instagram" },
  { key: "instagram_url_2", label: "Second Instagram" },
  { key: "facebook_url", label: "Facebook" },
  { key: "youtube_url", label: "YouTube channel" },
  { key: "showreel_url", label: "Home page film (YouTube or Vimeo)" },
] as const;

function SettingsForm({ settings }: { settings: SiteSettings }) {
  const refresh = useRefresh();
  const [draft, setDraft] = useState(settings);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const patch = (values: Partial<SiteSettings>) => setDraft((d) => ({ ...d, ...values }));

  async function save(event: FormEvent) {
    event.preventDefault();
    if (draft.whatsapp.trim() && !whatsappLink(draft.whatsapp))
      return setError("Enter a full WhatsApp number.");
    const bad = LINKS.find(({ key }) => draft[key].trim() && !safeExternalUrl(draft[key]));
    if (bad) return setError(`${bad.label} needs a full link that starts with https://`);
    setError(null);
    setSaving(true);
    const { id: _id, updated_at: _updated, ...values } = draft;
    for (const { key } of LINKS) values[key] = values[key].trim();
    const result = await supabase
      .from("site_settings")
      .update({ ...values, updated_at: new Date().toISOString() })
      .eq("id", 1);
    setSaving(false);
    if (result.error) return failed("The site details were not saved.");
    await discardFiles([settings.hero_image_url, settings.about_image_url]);
    toast.success("Site details saved");
    await refresh();
  }

  return (
    <form
      onSubmit={save}
      className="grid gap-8 bg-background p-5 lg:grid-cols-[14rem_14rem_minmax(0,1fr)] lg:p-8"
    >
      <div>
        <ImageField
          label="Home page portrait"
          value={draft.hero_image_url}
          onChange={(hero_image_url) => patch({ hero_image_url })}
          className="aspect-[4/5]"
        />
        <p className="mt-2 text-xs text-muted-foreground">
          Use a PNG with the background removed, so the headline can wrap around you.
        </p>
      </div>
      <div>
        <ImageField
          label="About portrait"
          value={draft.about_image_url}
          onChange={(about_image_url) => patch({ about_image_url })}
          className="aspect-[4/5]"
        />
        <p className="mt-2 text-xs text-muted-foreground">A cut-out PNG works best here too.</p>
      </div>
      <div className="grid content-start gap-5">
        <StudioField id="set-about" label="About me">
          <Textarea
            id="set-about"
            rows={6}
            value={draft.about_text}
            onChange={(e) => patch({ about_text: e.target.value })}
          />
        </StudioField>
        <div className="grid gap-4 sm:grid-cols-3">
          <StudioField id="set-events" label="Events covered">
            <Input
              id="set-events"
              value={draft.events_count}
              onChange={(e) => patch({ events_count: e.target.value })}
            />
          </StudioField>
          <StudioField id="set-clients" label="Happy clients">
            <Input
              id="set-clients"
              value={draft.clients_count}
              onChange={(e) => patch({ clients_count: e.target.value })}
            />
          </StudioField>
          <StudioField id="set-videos" label="Videos created">
            <Input
              id="set-videos"
              value={draft.videos_count}
              onChange={(e) => patch({ videos_count: e.target.value })}
            />
          </StudioField>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <StudioField id="set-whatsapp" label="WhatsApp number">
            <Input
              id="set-whatsapp"
              type="tel"
              value={draft.whatsapp}
              onChange={(e) => patch({ whatsapp: e.target.value })}
            />
          </StudioField>
          {LINKS.map(({ key, label }) => (
            <StudioField key={key} id={`set-${key}`} label={label}>
              <Input
                id={`set-${key}`}
                type="url"
                placeholder="https://"
                value={draft[key]}
                onChange={(e) => patch({ [key]: e.target.value })}
              />
            </StudioField>
          ))}
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <SaveButton saving={saving} />
      </div>
    </form>
  );
}
