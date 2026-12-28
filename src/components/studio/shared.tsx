import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { ImageUp, LoaderCircle } from "lucide-react";
import { useCallback, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { ownerUrl, uploadMedia } from "@/lib/studio-upload";
import { cn } from "@/lib/utils";

/** Refreshes the manager's lists and the public pages after a change. */
export function useRefresh() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["studio"] }),
      router.invalidate(),
    ]);
  }, [queryClient, router]);
}

export function useCategories() {
  return useQuery({
    queryKey: ["studio", "categories"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .order("sort_order")
        .order("id");
      if (error) throw error;
      return data;
    },
  });
}

export function useProjects() {
  return useQuery({
    queryKey: ["studio", "projects"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("sort_order")
        .order("id");
      if (error) throw error;
      return data;
    },
  });
}

export function failed(message: string) {
  toast.error(message, { description: "Nothing was changed. Please try again." });
}

export function ListState({
  loading,
  error,
  empty,
}: {
  loading: boolean;
  error: boolean;
  empty: string | null;
}) {
  if (loading) {
    return (
      <p className="flex items-center justify-center gap-3 py-20 text-muted-foreground">
        <LoaderCircle className="size-5 animate-spin" /> Loading
      </p>
    );
  }
  if (error)
    return (
      <p className="border border-border bg-background p-10 text-center">
        This list could not be loaded. Reload the page to try again.
      </p>
    );
  if (empty)
    return (
      <p className="border border-border bg-background p-10 text-center text-muted-foreground">
        {empty}
      </p>
    );
  return null;
}

export function StudioImage({ src, className }: { src: string | null; className?: string }) {
  const { data } = useQuery({
    queryKey: ["owner-url", src],
    queryFn: () => ownerUrl(src ?? ""),
    enabled: !!src,
    staleTime: 50 * 60_000,
  });
  if (!src) return <span className={cn("block bg-paper", className)} />;
  return data ? (
    <img src={data} alt="" loading="lazy" className={cn("bg-paper object-cover", className)} />
  ) : (
    <span className={cn("block animate-pulse bg-paper", className)} />
  );
}

export function StudioField({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Picture with an upload button; the parent saves the new address. */
export function ImageField({
  label,
  value,
  onChange,
  className = "aspect-[4/3]",
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  className?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  async function choose(file: File | undefined) {
    if (!file) return;
    setProgress(0);
    try {
      onChange((await uploadMedia(file, setProgress)).url);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The photo was not uploaded.");
    } finally {
      setProgress(null);
      if (input.current) input.current.value = "";
    }
  }
  return (
    <div className="grid content-start gap-2">
      <span className="text-sm font-medium">{label}</span>
      <StudioImage src={value || null} className={cn("w-full", className)} />
      <input
        ref={input}
        type="file"
        accept="image/*"
        aria-label={label}
        className="hidden"
        onChange={(e) => void choose(e.target.files?.[0])}
      />
      <Button
        type="button"
        variant="outline"
        disabled={progress !== null}
        onClick={() => input.current?.click()}
      >
        {progress !== null ? <LoaderCircle className="animate-spin" /> : <ImageUp />}
        {progress !== null
          ? `Uploading ${Math.round(progress * 100)}%`
          : value
            ? "Replace photo"
            : "Upload photo"}
      </Button>
    </div>
  );
}

export function ConfirmDelete({
  title,
  text,
  onConfirm,
  children,
}: {
  title: string;
  text: string;
  onConfirm: () => void;
  children: ReactNode;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{text}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={onConfirm}
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function PanelTitle({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="display text-4xl">{title}</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{text}</p>
      </div>
      {action}
    </div>
  );
}
