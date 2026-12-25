import type { Database } from "@/integrations/supabase/types";
export type GalleryItem = Omit<Database["public"]["Tables"]["gallery_items"]["Row"], "owner_id"> & {
  url: string | null;
};
export const GALLERY_MAX_BYTES = 2 * 1024 * 1024 * 1024;
export const galleryMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "image/heic",
  "image/heif",
  "image/tiff",
  "image/bmp",
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/x-m4v",
  "video/x-msvideo",
  "video/x-matroska",
  "video/mpeg",
  "video/3gpp",
] as const;
const extensionTypes: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
  heic: "image/heic",
  heif: "image/heif",
  tif: "image/tiff",
  tiff: "image/tiff",
  bmp: "image/bmp",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
  m4v: "video/x-m4v",
  avi: "video/x-msvideo",
  mkv: "video/x-matroska",
  mpeg: "video/mpeg",
  mpg: "video/mpeg",
  "3gp": "video/3gpp",
};
export function galleryMime(file: Pick<File, "name" | "type">) {
  if ((galleryMimeTypes as readonly string[]).includes(file.type)) return file.type;
  return extensionTypes[file.name.split(".").pop()?.toLowerCase() ?? ""] ?? null;
}
export function validateGalleryFile(file: Pick<File, "name" | "type" | "size">) {
  if (!galleryMime(file)) return "Please choose a photo or video in a supported format.";
  if (!file.size) return "This file is empty.";
  if (file.size > GALLERY_MAX_BYTES) return "Please choose a file of 2 GB or smaller.";
  return null;
}
export function galleryPath(ownerId: string, id: string) {
  return `${ownerId}/${id}/original`;
}
export function formatGallerySize(bytes: number) {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
