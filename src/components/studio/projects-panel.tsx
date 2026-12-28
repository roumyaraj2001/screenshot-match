import { Eye, EyeOff, LoaderCircle, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Category, Project } from "@/lib/site.functions";
import { discardFiles } from "@/lib/studio-upload";
import {
  ConfirmDelete,
  failed,
  ImageField,
  ListState,
  PanelTitle,
  StudioField,
  StudioImage,
  useCategories,
  useProjects,
  useRefresh,
} from "./shared";

type Draft = Omit<Project, "id" | "created_at" | "slug"> & { id: string | null; slug: string };

function slugify(title: string) {
  const base = title
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "project"}-${crypto.randomUUID().slice(0, 4)}`;
}

export function ProjectsPanel() {
  const refresh = useRefresh();
  const categories = useCategories();
  const projects = useProjects();
  const [draft, setDraft] = useState<Draft | null>(null);
  const rows = projects.data ?? [];

  async function remove(project: Project) {
    const { error } = await supabase.from("projects").delete().eq("id", project.id);
    if (error) return failed("The project was not deleted.");
    await discardFiles([project.cover_url]);
    toast.success("Project deleted");
    await refresh();
  }

  return (
    <section>
      <PanelTitle
        title="Projects"
        text="A project groups photos and videos under one title. Featured projects appear on the home page, up to five."
        action={
          <Button
            disabled={!categories.data?.length}
            onClick={() =>
              setDraft({
                id: null,
                slug: "",
                category_id: categories.data?.[0]?.id ?? "",
                title: "",
                description: "",
                year: new Date().getFullYear(),
                cover_url: "",
                featured: false,
                published: true,
                sort_order: Math.min(0, ...rows.map((r) => r.sort_order)) - 1,
              })
            }
          >
            <Plus /> New project
          </Button>
        }
      />
      <ListState
        loading={projects.isPending}
        error={projects.isError}
        empty={projects.isSuccess && rows.length === 0 ? "No projects yet." : null}
      />
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((project) => (
          <li key={project.id} className="bg-background">
            <StudioImage src={project.cover_url || null} className="aspect-[16/9] w-full" />
            <div className="p-4">
              <h3 className="font-display text-xl uppercase">{project.title}</h3>
              <p className="text-sm text-muted-foreground">
                {categories.data?.find((c) => c.id === project.category_id)?.title}, {project.year}
              </p>
              <p className="mt-2 flex flex-wrap gap-4 text-xs">
                <span className="flex items-center gap-1.5">
                  {project.published ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                  {project.published ? "Visible" : "Hidden"}
                </span>
                {project.featured && (
                  <span className="flex items-center gap-1.5">
                    <Star className="size-4 fill-lime" /> Featured
                  </span>
                )}
              </p>
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setDraft(project)}>
                  <Pencil /> Edit
                </Button>
                <ConfirmDelete
                  title={`Delete ${project.title}?`}
                  text="The project page goes away. Its photos and videos stay in the category gallery and become visible there."
                  onConfirm={() => void remove(project)}
                >
                  <Button size="sm" variant="ghost">
                    <Trash2 /> Delete
                  </Button>
                </ConfirmDelete>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {draft && (
        <ProjectForm
          key={draft.id ?? "new"}
          initial={draft}
          categories={categories.data ?? []}
          onClose={() => setDraft(null)}
        />
      )}
    </section>
  );
}

function ProjectForm({
  initial,
  categories,
  onClose,
}: {
  initial: Draft;
  categories: Category[];
  onClose: () => void;
}) {
  const refresh = useRefresh();
  const [draft, setDraft] = useState(initial);
  const [saving, setSaving] = useState(false);
  const patch = (values: Partial<Draft>) => setDraft((d) => ({ ...d, ...values }));

  async function save(event: FormEvent) {
    event.preventDefault();
    const values = {
      category_id: draft.category_id,
      title: draft.title.trim(),
      description: draft.description.trim(),
      year: draft.year,
      cover_url: draft.cover_url,
      featured: draft.featured,
      published: draft.published,
      sort_order: draft.sort_order,
    };
    setSaving(true);
    let failedToSave = false;
    if (draft.id) {
      const { error } = await supabase.from("projects").update(values).eq("id", draft.id);
      failedToSave = !!error;
      // Keep a project's work in the same category as the project itself.
      if (!error && draft.category_id !== initial.category_id) {
        const moved = await supabase
          .from("media_items")
          .update({ category_id: draft.category_id })
          .eq("project_id", draft.id);
        if (moved.error)
          toast.error("The project moved, but its photos and videos did not. Save again to retry.");
      }
    } else {
      const { error } = await supabase
        .from("projects")
        .insert({ ...values, slug: slugify(values.title) });
      failedToSave = !!error;
    }
    setSaving(false);
    if (failedToSave) return failed("The project was not saved.");
    if (initial.cover_url !== draft.cover_url) await discardFiles([initial.cover_url]);
    toast.success("Project saved");
    await refresh();
    onClose();
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92svh] overflow-y-auto sm:max-w-2xl">
        <form onSubmit={save} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>{draft.id ? "Edit project" : "New project"}</DialogTitle>
            <DialogDescription>
              After saving, add its photos and videos in Photos &amp; videos.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-5 sm:grid-cols-2">
            <ImageField
              label="Cover photo"
              value={draft.cover_url}
              onChange={(cover_url) => patch({ cover_url })}
            />
            <div className="grid content-start gap-4">
              <StudioField id="project-title" label="Project name">
                <Input
                  id="project-title"
                  required
                  maxLength={120}
                  value={draft.title}
                  onChange={(e) => patch({ title: e.target.value })}
                />
              </StudioField>
              <StudioField id="project-category" label="Category">
                <Select
                  value={draft.category_id}
                  onValueChange={(category_id) => patch({ category_id })}
                >
                  <SelectTrigger id="project-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </StudioField>
              <StudioField id="project-year" label="Year">
                <Input
                  id="project-year"
                  type="number"
                  min={1990}
                  max={2100}
                  required
                  value={draft.year || ""}
                  onChange={(e) => patch({ year: Number(e.target.value) })}
                />
              </StudioField>
            </div>
          </div>
          <StudioField id="project-description" label="Description (optional)">
            <Textarea
              id="project-description"
              rows={3}
              value={draft.description}
              onChange={(e) => patch({ description: e.target.value })}
            />
          </StudioField>
          <div className="flex flex-wrap gap-8">
            <div className="flex items-center gap-3">
              <Switch
                id="project-featured"
                checked={draft.featured}
                onCheckedChange={(featured) => patch({ featured })}
              />
              <Label htmlFor="project-featured">Feature on home page</Label>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                id="project-published"
                checked={draft.published}
                onCheckedChange={(published) => patch({ published })}
              />
              <Label htmlFor="project-published">Visible on website</Label>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <LoaderCircle className="animate-spin" />} Save project
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
