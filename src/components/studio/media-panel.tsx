import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Link2,
  LoaderCircle,
  Pencil,
  Play,
  Trash2,
} from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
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
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { embedUrl, youtubeThumbnail } from "@/lib/links";
import type { MediaItem } from "@/lib/site.functions";
import { discardFiles, uploadMedia } from "@/lib/studio-upload";
import { cn } from "@/lib/utils";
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

interface Job {
  id: string;
  name: string;
  progress: number;
  error?: string;
}
const NONE = "none";

async function fetchAll(categoryId: string) {
  const all: MediaItem[] = [];
  for (;;) {
    const { data, error } = await supabase
      .from("media_items")
      .select("*")
      .eq("category_id", categoryId)
      .order("sort_order")
      .order("created_at", { ascending: false })
      .order("id")
      .range(all.length, all.length + 499);
    if (error) throw error;
    all.push(...data);
    if (data.length === 0) return all;
  }
}

export function MediaPanel() {
  const refresh = useRefresh();
  const categories = useCategories();
  const projects = useProjects();
  const [picked, setPicked] = useState<string | null>(null);
  const [project, setProject] = useState(NONE);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [dragging, setDragging] = useState(false);
  const [editing, setEditing] = useState<MediaItem | null>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const categoryId = picked ?? categories.data?.[0]?.id ?? null;
  const own = (projects.data ?? []).filter((p) => p.category_id === categoryId);

  const list = useQuery({
    queryKey: ["studio", "media", categoryId],
    queryFn: () => fetchAll(categoryId ?? ""),
    enabled: !!categoryId,
  });
  const items = list.data ?? [];
  const uploading = jobs.some((job) => !job.error);

  /** New work goes to the front of its gallery. */
  const frontPosition = () => Math.min(0, ...items.map((item) => item.sort_order)) - 1;

  async function addFiles(files: File[]) {
    if (!categoryId || files.length === 0) return;
    const queue = files.map((file) => ({ file, id: crypto.randomUUID() }));
    setJobs((current) => [
      ...current.filter((j) => !j.error),
      ...queue.map(({ file, id }) => ({ id, name: file.name, progress: 0 })),
    ]);
    let position = frontPosition() - files.length + 1;
    let done = 0;
    for (const { file, id } of queue) {
      try {
        const media = await uploadMedia(file, (progress) =>
          setJobs((current) => current.map((j) => (j.id === id ? { ...j, progress } : j))),
        );
        const { error } = await supabase.from("media_items").insert({
          ...media,
          category_id: categoryId,
          project_id: project === NONE ? null : project,
          sort_order: position,
        });
        if (error) {
          await discardFiles([media.url, media.thumb_url, media.poster_url]);
          throw new Error("The file was uploaded but could not be added to the gallery.");
        }
        position += 1;
        done += 1;
        setJobs((current) => current.filter((j) => j.id !== id));
      } catch (error) {
        const message = error instanceof Error ? error.message : "The upload did not finish.";
        setJobs((current) => current.map((j) => (j.id === id ? { ...j, error: message } : j)));
      }
    }
    if (input.current) input.current.value = "";
    if (done > 0)
      toast.success(done === 1 ? "Added to the gallery" : `${done} files added to the gallery`);
    await refresh();
  }

  async function move(index: number, by: number) {
    const reordered = [...items];
    const [item] = reordered.splice(index, 1);
    if (!item) return;
    reordered.splice(index + by, 0, item);
    const changed = reordered.flatMap((entry, i) =>
      entry.sort_order === i ? [] : [{ id: entry.id, sort_order: i }],
    );
    const results = await Promise.all(
      changed.map(({ id, sort_order }) =>
        supabase.from("media_items").update({ sort_order }).eq("id", id),
      ),
    );
    if (results.some((r) => r.error)) toast.error("Some items were not moved. Please try again.");
    await refresh();
  }

  async function remove(item: MediaItem) {
    const { error } = await supabase.from("media_items").delete().eq("id", item.id);
    if (error) return failed("The item was not deleted.");
    await discardFiles([item.url, item.thumb_url, item.poster_url]);
    toast.success("Deleted from the gallery");
    await refresh();
  }

  return (
    <section>
      <PanelTitle
        title="Photos & videos"
        text="Pick a category, then add, replace, arrange or delete its work. Photos are resized for fast loading."
      />
      <div className="mb-6 grid gap-4 bg-background p-5 md:grid-cols-2">
        <StudioField id="media-category" label="Category">
          <Select
            value={categoryId ?? ""}
            onValueChange={(value) => {
              setPicked(value);
              setProject(NONE);
            }}
            disabled={uploading}
          >
            <SelectTrigger id="media-category">
              <SelectValue placeholder="Choose a category" />
            </SelectTrigger>
            <SelectContent>
              {categories.data?.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </StudioField>
        <StudioField id="media-project" label="Add new uploads to project">
          <Select value={project} onValueChange={setProject} disabled={uploading}>
            <SelectTrigger id="media-project">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>Gallery only, no project</SelectItem>
              {own.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </StudioField>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!uploading) void addFiles([...e.dataTransfer.files]);
        }}
        className={cn(
          "mb-6 border-2 border-dashed bg-background p-8 text-center",
          dragging ? "border-royal bg-lime/20" : "border-input",
        )}
      >
        <p className="font-display text-xl uppercase">Drop photos and videos here</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <input
            ref={input}
            type="file"
            multiple
            accept="image/*,video/*"
            aria-label="Photos and videos to upload"
            className="hidden"
            onChange={(e) => void addFiles([...(e.target.files ?? [])])}
          />
          <Button onClick={() => input.current?.click()} disabled={uploading || !categoryId}>
            {uploading ? <LoaderCircle className="animate-spin" /> : <ImagePlus />} Choose files
          </Button>
          <Button variant="outline" onClick={() => setLinkOpen(true)} disabled={!categoryId}>
            <Link2 /> Add YouTube or Vimeo link
          </Button>
        </div>
        {jobs.length > 0 && (
          <ul className="mx-auto mt-6 grid max-w-xl gap-3 text-left text-sm" aria-live="polite">
            {jobs.map((job) => (
              <li key={job.id}>
                <span className="flex justify-between gap-4">
                  <span className="truncate">{job.name}</span>
                  {!job.error && <span>{Math.round(job.progress * 100)}%</span>}
                </span>
                {job.error ? (
                  <span className="text-destructive">{job.error}</span>
                ) : (
                  <Progress value={job.progress * 100} className="mt-1 h-1.5" />
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <ListState
        loading={list.isPending || categories.isPending}
        error={list.isError || categories.isError}
        empty={
          list.isSuccess && items.length === 0
            ? "This gallery is empty. Add your first photo or video above."
            : null
        }
      />
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {items.map((item, i) => (
          <li key={item.id} className="bg-background">
            <div className="relative">
              <StudioImage
                src={item.kind === "video" ? item.poster_url : (item.thumb_url ?? item.url)}
                className="aspect-[4/3] w-full"
              />
              {item.kind === "video" && (
                <span className="absolute left-2 top-2 grid size-8 place-items-center rounded-full bg-lime text-ink">
                  <Play className="size-4 fill-current" aria-label="Video" />
                </span>
              )}
            </div>
            <div className="p-3">
              <p className="truncate text-sm font-medium">{item.title || "Untitled"}</p>
              <p className="truncate text-xs text-muted-foreground">
                {own.find((p) => p.id === item.project_id)?.title ?? "Gallery only"}
              </p>
              <div className="mt-2 flex flex-wrap">
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Move earlier"
                  disabled={i === 0}
                  onClick={() => void move(i, -1)}
                >
                  <ArrowLeft />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Move later"
                  disabled={i === items.length - 1}
                  onClick={() => void move(i, 1)}
                >
                  <ArrowRight />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={`Edit ${item.title || "item"}`}
                  onClick={() => setEditing(item)}
                >
                  <Pencil />
                </Button>
                <ConfirmDelete
                  title={`Delete this ${item.kind}?`}
                  text="It will disappear from your website and its file will be removed."
                  onConfirm={() => void remove(item)}
                >
                  <Button size="icon" variant="ghost" aria-label={`Delete ${item.title || "item"}`}>
                    <Trash2 />
                  </Button>
                </ConfirmDelete>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {editing && (
        <EditMedia
          key={editing.id}
          item={editing}
          projects={own}
          onClose={() => setEditing(null)}
        />
      )}
      {linkOpen && categoryId && (
        <AddLink
          categoryId={categoryId}
          projectId={project === NONE ? null : project}
          position={frontPosition()}
          onClose={() => setLinkOpen(false)}
        />
      )}
    </section>
  );
}

function EditMedia({
  item,
  projects,
  onClose,
}: {
  item: MediaItem;
  projects: { id: string; title: string; cover_url: string }[];
  onClose: () => void;
}) {
  const refresh = useRefresh();
  const [draft, setDraft] = useState(item);
  const [progress, setProgress] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  async function replace(chosen: File | undefined) {
    if (!chosen) return;
    setProgress(0);
    try {
      const media = await uploadMedia(chosen, setProgress);
      setDraft((d) => ({ ...d, ...media }));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The file was not uploaded.");
    } finally {
      setProgress(null);
    }
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    const { title, description, project_id, kind, url, thumb_url, poster_url, width, height } =
      draft;
    const { error } = await supabase
      .from("media_items")
      .update({
        title: title.trim(),
        description: description.trim(),
        project_id,
        kind,
        url,
        thumb_url,
        poster_url,
        width,
        height,
      })
      .eq("id", item.id);
    setSaving(false);
    if (error) return failed("The item was not saved.");
    await discardFiles([item.url, item.thumb_url, item.poster_url]);
    toast.success("Saved");
    await refresh();
    onClose();
  }
  async function useAsCover() {
    const image = draft.kind === "photo" ? draft.url : draft.poster_url;
    if (!image) return;
    const { error } = await supabase
      .from("categories")
      .update({ cover_url: image })
      .eq("id", item.category_id);
    if (error) return failed("The cover was not changed.");
    toast.success("Category cover changed");
    await refresh();
  }

  const unsavedFile = draft.url !== item.url;
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92svh] overflow-y-auto sm:max-w-2xl">
        <form onSubmit={save} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>Edit {draft.kind}</DialogTitle>
            <DialogDescription>Changes appear on your website when you save.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="grid content-start gap-2">
              {draft.kind === "video" ? (
                <ImageField
                  label="Video cover"
                  value={draft.poster_url ?? ""}
                  onChange={(poster_url) => setDraft((d) => ({ ...d, poster_url }))}
                />
              ) : (
                <StudioImage src={draft.thumb_url ?? draft.url} className="aspect-[4/3] w-full" />
              )}
              <input
                ref={file}
                type="file"
                accept="image/*,video/*"
                aria-label="Replacement file"
                className="hidden"
                onChange={(e) => void replace(e.target.files?.[0])}
              />
              <Button
                type="button"
                variant="outline"
                disabled={progress !== null}
                onClick={() => file.current?.click()}
              >
                {progress !== null
                  ? `Uploading ${Math.round(progress * 100)}%`
                  : `Replace ${draft.kind}`}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={unsavedFile}
                onClick={() => void useAsCover()}
              >
                Use as category cover
              </Button>
            </div>
            <div className="grid content-start gap-4">
              <StudioField id="edit-title" label="Title">
                <Input
                  id="edit-title"
                  value={draft.title}
                  onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                />
              </StudioField>
              <StudioField id="edit-description" label="Description (optional)">
                <Textarea
                  id="edit-description"
                  rows={4}
                  value={draft.description}
                  onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
                />
              </StudioField>
              <StudioField id="edit-project" label="Project">
                <Select
                  value={draft.project_id ?? NONE}
                  onValueChange={(v) =>
                    setDraft((d) => ({ ...d, project_id: v === NONE ? null : v }))
                  }
                >
                  <SelectTrigger id="edit-project">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NONE}>Gallery only, no project</SelectItem>
                    {projects.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </StudioField>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving || progress !== null}>
              {saving && <LoaderCircle className="animate-spin" />} Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AddLink({
  categoryId,
  projectId,
  position,
  onClose,
}: {
  categoryId: string;
  projectId: string | null;
  position: number;
  onClose: () => void;
}) {
  const refresh = useRefresh();
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!embedUrl(url.trim())) return setError("Paste a full YouTube or Vimeo video link.");
    setSaving(true);
    const result = await supabase.from("media_items").insert({
      category_id: categoryId,
      project_id: projectId,
      kind: "video",
      title: title.trim(),
      url: url.trim(),
      poster_url: youtubeThumbnail(url.trim()),
      width: 1280,
      height: 720,
      sort_order: position,
    });
    setSaving(false);
    if (result.error) return failed("The video was not added.");
    toast.success("Video added");
    await refresh();
    onClose();
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form onSubmit={save} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>Add a video link</DialogTitle>
            <DialogDescription>
              The video plays inside your website. For Vimeo, add a cover afterwards with Edit.
            </DialogDescription>
          </DialogHeader>
          <StudioField id="link-url" label="Video link">
            <Input
              id="link-url"
              type="url"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setError(null);
              }}
              placeholder="https://www.youtube.com/watch?v="
            />
          </StudioField>
          {error && (
            <p role="alert" className="-mt-3 text-sm text-destructive">
              {error}
            </p>
          )}
          <StudioField id="link-title" label="Title">
            <Input id="link-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </StudioField>
          <DialogFooter>
            <Button type="submit" disabled={saving}>
              Add video
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
