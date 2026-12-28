/** wa.me link for a phone number; ten-digit numbers are treated as Indian (+91). */
export function whatsappLink(number: string, message?: string): string | null {
  const digits = number.replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length < 8) return null;
  const full = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${full}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

export function formatPhone(number: string): string {
  const digits = number.replace(/\D/g, "").replace(/^0+/, "");
  const full = digits.length === 10 ? `91${digits}` : digits;
  return full.startsWith("91") && full.length === 12
    ? `+91 ${full.slice(2, 7)} ${full.slice(7)}`
    : `+${full}`;
}

/** Player address for a YouTube or Vimeo link, or null when the link is a plain video file. */
export function embedUrl(url: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  const host = parsed.hostname.replace(/^(www|m)\./, "");
  const parts = parsed.pathname.split("/").filter(Boolean);
  let youtubeId: string | null | undefined;
  if (host === "youtu.be") youtubeId = parts[0];
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    youtubeId = ["shorts", "embed", "live"].includes(parts[0] ?? "")
      ? parts[1]
      : parsed.searchParams.get("v");
  }
  if (youtubeId && /^[\w-]{6,}$/.test(youtubeId)) {
    return `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`;
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = parts.find((part) => /^\d+$/.test(part));
    if (id) return `https://player.vimeo.com/video/${id}?autoplay=1`;
  }
  return null;
}

/** Still image YouTube publishes for a video link. */
export function youtubeThumbnail(url: string): string | null {
  const id = embedUrl(url)?.match(/youtube-nocookie\.com\/embed\/([\w-]+)/)?.[1];
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
}

export function safeExternalUrl(value: string): string | null {
  return /^https:\/\//i.test(value.trim()) ? value.trim() : null;
}
