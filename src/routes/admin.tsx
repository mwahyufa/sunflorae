import { createFileRoute } from "@tanstack/react-router";
import { EditorPage } from "@/components/scrapbook/editor";
export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Dear Rae — The Private Little Desk" },
      { name: "description", content: "A private place to make Rae’s scrapbook personal." },
      { property: "og:title", content: "Dear Rae — The Private Little Desk" },
      {
        property: "og:description",
        content: "A private place for letters, memories, and little wishes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: EditorPage,
});
