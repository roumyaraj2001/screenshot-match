const PHOTO_WORD = /\b(photography|photographs?|photos?)\b/i;
const VIDEO_WORD = /\b(videography|videos?|films?)\b/i;

/** Drops one word and the "&" joining it, or swaps it when the title lacks the other word. */
function only(title: string, keep: RegExp, drop: RegExp, replacement: string) {
  if (!drop.test(title)) return title;
  if (!keep.test(title)) return title.replace(drop, replacement);
  const word = drop.source;
  const joiner = "(?:&|and|,|/|\\+)";
  return title
    .replace(new RegExp(`${word}\\s*${joiner}\\s*|\\s*${joiner}\\s*${word}|${word}`, "i"), "")
    .replace(/\s+/g, " ")
    .trim();
}

/** "Wedding Photography & Videos" becomes "Wedding Photography". */
export const photoLabel = (title: string) => only(title, PHOTO_WORD, VIDEO_WORD, "Photography");

/** "Wedding Photography & Videos" becomes "Wedding Videos". */
export const videoLabel = (title: string) => only(title, VIDEO_WORD, PHOTO_WORD, "Videos");
