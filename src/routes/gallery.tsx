import { createFileRoute } from "@tanstack/react-router";
import { GalleryPage } from "@/components/scrapbook/gallery";
export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Dear Rae — Her Private Gallery" },
      {
        name: "description",
        content: "A private collection of photographs and little films, kept with care.",
      },
      { property: "og:title", content: "Dear Rae — Her Private Gallery" },
      {
        property: "og:description",
        content: "A private collection of photographs and little films, kept with care.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: GalleryPage,
});
