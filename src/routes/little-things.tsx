import { createFileRoute } from "@tanstack/react-router";
import { scrapbookQuery } from "@/lib/scrapbook";
import { ReasonsPage } from "@/components/scrapbook/pages";

export const Route = createFileRoute("/little-things")({
  loader: ({ context }) => context.queryClient.ensureQueryData(scrapbookQuery),
  head: () => ({
    meta: [
      { title: "Dear Rae — A Hundred Little Things" },
      {
        name: "description",
        content: "Discover a hundred gentle notes of appreciation, one little page at a time.",
      },
      { property: "og:title", content: "Dear Rae — A Hundred Little Things" },
      {
        property: "og:description",
        content: "Discover a hundred gentle notes of appreciation, one little page at a time.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReasonsPage,
});
