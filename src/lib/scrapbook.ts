import { queryOptions } from "@tanstack/react-query";
import type { Database } from "@/integrations/supabase/types";
import { getScrapbook } from "./scrapbook.functions";

export const contentTables = [
  "site_settings",
  "love_letters",
  "memories",
  "bucket_list",
  "surprises",
] as const;
export type ContentTable = (typeof contentTables)[number];
export type Content = { [K in ContentTable]: Database["public"]["Tables"][K]["Row"][] } & {
  watch_titles: Database["public"]["Tables"]["watch_titles"]["Row"][];
};
export const scrapbookQuery = queryOptions({
  queryKey: ["scrapbook"],
  queryFn: () => getScrapbook(),
  staleTime: 60_000,
});
export const chapters = [
  {
    path: "/welcome",
    title: "The first page",
    short: "Welcome",
    subtitle: "A little corner, made with care.",
  },
  {
    path: "/letter",
    title: "A letter for you",
    short: "A letter",
    subtitle: "A few words I wanted you to keep.",
  },
  {
    path: "/memories",
    title: "Our little memories",
    short: "Memories",
    subtitle: "Little moments. Lovely keepsakes.",
  },
  {
    path: "/movies",
    title: "Movies & TV Shows We’ve Watched Together",
    short: "Movie nights",
    subtitle: "A little collection of the stories we’ve enjoyed side by side.",
  },
  {
    path: "/bucket-list",
    title: "Our little bucket list",
    short: "Maybe someday",
    subtitle: "Maybe someday, if you’d like.",
  },
  {
    path: "/surprises",
    title: "Secret little surprises",
    short: "Little secrets",
    subtitle: "Some things are nicer tucked inside an envelope.",
  },
  {
    path: "/final",
    title: "One last little note",
    short: "The final letter",
    subtitle: "Every little world has a last page. Not an ending.",
  },
] as const;
export function validatePhoto(file: Pick<File, "size" | "type">) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    return "Please choose a JPG, PNG, or WebP photo.";
  if (file.size > 5 * 1024 * 1024) return "Please choose a photo smaller than 5 MB.";
  return null;
}
