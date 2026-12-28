import * as tus from "tus-js-client";

import { supabase } from "@/integrations/supabase/client";

const PREFIX = "/api/public/media/";

export interface UploadedMedia {
  kind: "photo" | "video";
  url: string;
  thumb_url: string | null;
  poster_url: string | null;
  width: number | null;
  height: number | null;
}

async function store(
  blob: Blob,
  extension: string,
  onProgress?: (fraction: number) => void,
): Promise<string> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error("Please sign in again before uploading.");
  const name = `${crypto.randomUUID()}.${extension}`;
  await new Promise<void>((resolve, reject) => {
    const upload = new tus.Upload(blob, {
      endpoint: `${import.meta.env["VITE_SUPABASE_URL"]}/storage/v1/upload/resumable`,
      retryDelays: [0, 2000, 5000, 10000, 20000],
      headers: {
        apikey: import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string,
      },
      uploadDataDuringCreation: true,
      removeFingerprintOnSuccess: true,
      chunkSize: 6 * 1024 * 1024,
      metadata: {
        bucketName: "media",
        objectName: name,
        contentType: blob.type,
        cacheControl: "31536000",
      },
      onBeforeRequest: async (request) => {
        // Long uploads can outlive a session token, so read it per request. Set only here:
        // the browser joins repeated headers instead of replacing them.
        const current = await supabase.auth.getSession();
        if (current.data.session) {
          request.setHeader("authorization", `Bearer ${current.data.session.access_token}`);
        }
      },
      onProgress: (sent, total) => onProgress?.(total ? sent / total : 0),
      onSuccess: () => resolve(),
      onError: () =>
        reject(new Error("The upload was interrupted. Check your connection and try again.")),
    });
    upload.start();
  });
  return PREFIX + name;
}

function drawScaled(
  source: CanvasImageSource,
  width: number,
  height: number,
  max: number,
  type = "image/webp",
) {
  const scale = Math.min(1, max / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d");
  if (!context) return Promise.reject(new Error("This browser cannot prepare images."));
  context.imageSmoothingQuality = "high";
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return new Promise<{ blob: Blob; extension: string; width: number; height: number }>(
    (resolve, reject) => {
      const finish = (blob: Blob | null) => {
        if (!blob) return reject(new Error("This image could not be prepared."));
        const extension = blob.type.split("/")[1]?.replace("jpeg", "jpg") ?? "webp";
        resolve({ blob, extension, width: canvas.width, height: canvas.height });
      };
      canvas.toBlob(
        (blob) => {
          // Safari ignores WebP and hands back a heavy PNG; use JPEG unless transparency matters.
          if (blob && blob.type !== "image/webp" && type !== "image/png") {
            canvas.toBlob(finish, "image/jpeg", 0.86);
          } else finish(blob);
        },
        "image/webp",
        0.86,
      );
    },
  );
}

async function uploadPhoto(
  file: File,
  onProgress?: (fraction: number) => void,
): Promise<UploadedMedia> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("This photo format is not supported. Save it as JPG, PNG or WebP first.");
  }
  try {
    const full = await drawScaled(bitmap, bitmap.width, bitmap.height, 2400, file.type);
    const thumb = await drawScaled(bitmap, bitmap.width, bitmap.height, 1000, file.type);
    const thumbUrl = await store(thumb.blob, thumb.extension);
    const url = await store(full.blob, full.extension, onProgress);
    return {
      kind: "photo",
      url,
      thumb_url: thumbUrl,
      poster_url: null,
      width: full.width,
      height: full.height,
    };
  } finally {
    bitmap.close();
  }
}

/** Takes a still from the film for its cover; films the browser cannot decode simply get none. */
async function videoStill(file: File) {
  const video = document.createElement("video");
  const objectUrl = URL.createObjectURL(file);
  try {
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    const event = (name: string) =>
      new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("timeout")), 15_000);
        video.addEventListener(name, () => (clearTimeout(timer), resolve()), { once: true });
        video.addEventListener("error", () => (clearTimeout(timer), reject(new Error("decode"))), {
          once: true,
        });
      });
    const loaded = event("loadeddata");
    video.src = objectUrl;
    await loaded;
    const seeked = event("seeked");
    video.currentTime = Math.min(1.5, (video.duration || 2) / 3);
    await seeked;
    if (!video.videoWidth) return null;
    const still = await drawScaled(video, video.videoWidth, video.videoHeight, 1600);
    return { still, width: video.videoWidth, height: video.videoHeight };
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function uploadVideo(
  file: File,
  onProgress?: (fraction: number) => void,
): Promise<UploadedMedia> {
  const preview = await videoStill(file);
  const posterUrl = preview ? await store(preview.still.blob, preview.still.extension) : null;
  const extension = /\.([a-z0-9]{2,5})$/i.exec(file.name)?.[1]?.toLowerCase() ?? "mp4";
  const url = await store(file, extension, onProgress);
  return {
    kind: "video",
    url,
    thumb_url: null,
    poster_url: posterUrl,
    width: preview?.width ?? null,
    height: preview?.height ?? null,
  };
}

export function uploadMedia(
  file: File,
  onProgress?: (fraction: number) => void,
): Promise<UploadedMedia> {
  if (file.type.startsWith("image/")) return uploadPhoto(file, onProgress);
  if (file.type.startsWith("video/")) return uploadVideo(file, onProgress);
  return Promise.reject(new Error("Choose a photo or a video file."));
}

/** Removes uploaded files that nothing on the site uses any more. */
export async function discardFiles(urls: (string | null | undefined)[]) {
  const own = [...new Set(urls.filter((url): url is string => !!url?.startsWith(PREFIX)))];
  const unused: string[] = [];
  for (const url of own) {
    const { data, error } = await supabase.rpc("is_public_media", { _url: url });
    if (!error && data === false) unused.push(url.slice(PREFIX.length));
  }
  if (unused.length > 0) await supabase.storage.from("media").remove(unused);
}

/** Address the signed-in owner can open even while a project is hidden. */
export async function ownerUrl(url: string): Promise<string> {
  if (!url.startsWith(PREFIX)) return url;
  const { data } = await supabase.storage
    .from("media")
    .createSignedUrl(url.slice(PREFIX.length), 3600);
  return data?.signedUrl ?? url;
}
