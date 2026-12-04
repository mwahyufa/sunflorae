import { createFileRoute } from "@tanstack/react-router";
import { scrapbookQuery } from "@/lib/scrapbook";
import { OpeningPage } from "@/components/scrapbook/pages";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(scrapbookQuery),
  head: () => ({
    meta: [
      { title: "Dear Rae — Something Little, Just for You" },
      {
        name: "description",
        content:
          "An unexpected little gift: a vintage envelope with letters, wishes, and thoughtful surprises for Rae.",
      },
      { property: "og:title", content: "Dear Rae — Something Little, Just for You" },
      {
        property: "og:description",
        content:
          "An unexpected little gift: a vintage envelope with letters, wishes, and thoughtful surprises for Rae.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OpeningPage,
});
