import { useQuery } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { Archive, Mail, MailOpen, Trash2 } from "lucide-react";
import { useState } from "react";

import { WhatsappIcon } from "@/components/site/marks";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { whatsappLink } from "@/lib/links";
import { cn } from "@/lib/utils";
import { ConfirmDelete, failed, ListState, PanelTitle, useRefresh } from "./shared";

const PAGE = 30;

export function EnquiriesPanel() {
  const refresh = useRefresh();
  const [archived, setArchived] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  const list = useQuery({
    queryKey: ["studio", "enquiries", archived, limit],
    queryFn: async () => {
      let query = supabase
        .from("enquiries")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .order("id")
        .range(0, limit - 1);
      query = archived ? query.eq("status", "archived") : query.neq("status", "archived");
      const { data, error, count } = await query;
      if (error) throw error;
      return { rows: data, count: count ?? 0 };
    },
    placeholderData: (previous) => previous,
  });
  const rows = list.data?.rows ?? [];

  async function setStatus(id: string, status: string) {
    const { error } = await supabase.from("enquiries").update({ status }).eq("id", id);
    if (error) return failed("The enquiry was not updated.");
    await refresh();
  }
  async function remove(id: string) {
    const { error } = await supabase.from("enquiries").delete().eq("id", id);
    if (error) return failed("The enquiry was not deleted.");
    await refresh();
  }

  return (
    <section>
      <PanelTitle
        title="Enquiries"
        text="Messages sent through the contact form, newest first."
        action={
          <Button variant="outline" onClick={() => setArchived((a) => !a)}>
            <Archive /> {archived ? "Show inbox" : "Show archive"}
          </Button>
        }
      />
      <ListState
        loading={list.isPending}
        error={list.isError}
        empty={
          list.isSuccess && rows.length === 0
            ? archived
              ? "The archive is empty."
              : "No enquiries yet."
            : null
        }
      />
      <ul className="grid gap-4">
        {rows.map((row) => {
          const chat = row.phone
            ? whatsappLink(row.phone, `Hi ${row.name}, thank you for your enquiry.`)
            : null;
          return (
            <li
              key={row.id}
              className={cn(
                "border-l-4 bg-background p-5",
                row.status === "new" ? "border-royal" : "border-border",
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-xl uppercase">{row.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {row.project_type}
                    {row.event_date && `, ${format(parseISO(row.event_date), "d MMM yyyy")}`}
                  </p>
                </div>
                <time className="text-xs text-muted-foreground">
                  {format(parseISO(row.created_at), "d MMM yyyy, HH:mm")}
                </time>
              </div>
              <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-relaxed">
                {row.message}
              </p>
              <p className="mt-3 break-words text-sm">
                {row.email}
                {row.phone && `, ${row.phone}`}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button asChild size="sm">
                  <a href={`mailto:${row.email}`}>
                    <Mail /> Reply
                  </a>
                </Button>
                {chat && (
                  <Button asChild size="sm" variant="outline">
                    <a href={chat} target="_blank" rel="noreferrer">
                      <WhatsappIcon /> WhatsApp
                    </a>
                  </Button>
                )}
                {row.status === "new" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void setStatus(row.id, "read")}
                  >
                    <MailOpen /> Mark read
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void setStatus(row.id, archived ? "read" : "archived")}
                >
                  <Archive /> {archived ? "Move to inbox" : "Archive"}
                </Button>
                <ConfirmDelete
                  title="Delete this enquiry?"
                  text={`The message from ${row.name} will be gone for good.`}
                  onConfirm={() => void remove(row.id)}
                >
                  <Button size="sm" variant="ghost">
                    <Trash2 /> Delete
                  </Button>
                </ConfirmDelete>
              </div>
            </li>
          );
        })}
      </ul>
      {(list.data?.count ?? 0) > rows.length && (
        <Button className="mt-6" variant="outline" onClick={() => setLimit((l) => l + PAGE)}>
          Show older enquiries
        </Button>
      )}
    </section>
  );
}
