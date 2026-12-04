import { createFileRoute } from "@tanstack/react-router";
import { scrapbookQuery } from "@/lib/scrapbook";
import { MemoriesPage } from "@/components/scrapbook/pages";

export const Route = createFileRoute("/memories")({
  loader: ({ context }) => context.queryClient.ensureQueryData(scrapbookQuery),
  head: () => ({
    meta: [
      { title: "Dear Rae — Our Little Memories" },
      {
        name: "description",
        content: "A photo journal with room for real moments and little memories.",
      },
      { property: "og:title", content: "Dear Rae — Our Little Memories" },
      {
        property: "og:description",
        content: "A photo journal with room for real moments and little memories.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MemoriesPage,
});
