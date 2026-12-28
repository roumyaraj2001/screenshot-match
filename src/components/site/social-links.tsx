import { Facebook, Instagram, Youtube } from "lucide-react";

import { useSite } from "@/hooks/use-site";
import { safeExternalUrl } from "@/lib/links";
import { cn } from "@/lib/utils";

export function SocialLinks({ className }: { className?: string }) {
  const { settings } = useSite();
  if (!settings) return null;
  const handle = (url: string) => url.replace(/\/+$/, "").split("/").pop() ?? "";
  const links = [
    {
      url: settings.instagram_url,
      label: `Instagram @${handle(settings.instagram_url)}`,
      Icon: Instagram,
    },
    {
      url: settings.instagram_url_2,
      label: `Instagram @${handle(settings.instagram_url_2)}`,
      Icon: Instagram,
    },
    { url: settings.facebook_url, label: "Facebook", Icon: Facebook },
    { url: settings.youtube_url, label: "YouTube", Icon: Youtube },
  ].flatMap((link) => {
    const href = safeExternalUrl(link.url);
    return href ? [{ ...link, href }] : [];
  });
  if (links.length === 0) return null;
  return (
    <ul className={cn("flex flex-wrap gap-x-6 gap-y-3", className)}>
      {links.map(({ href, label, Icon }) => (
        <li key={href}>
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-11 items-center gap-3 text-sm text-chalk transition-colors hover:text-lime"
          >
            <Icon className="size-5 text-lime" aria-hidden="true" />
            {label.replace("Instagram ", "")}
          </a>
        </li>
      ))}
    </ul>
  );
}
