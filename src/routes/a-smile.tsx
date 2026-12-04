import { createFileRoute } from "@tanstack/react-router";
import { scrapbookQuery } from "@/lib/scrapbook";
import { ComfortPage } from "@/components/scrapbook/pages";

export const Route = createFileRoute("/a-smile")({
  loader: ({ context }) => context.queryClient.ensureQueryData(scrapbookQuery),
  head: () => ({
    meta: [
      { title: "Dear Rae — For the Heavier Days" },
      {
        name: "description",
        content: "A comforting little note for the kind of day you are having.",
      },
      { property: "og:title", content: "Dear Rae — For the Heavier Days" },
      {
        property: "og:description",
        content: "A comforting little note for the kind of day you are having.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ComfortPage,
});
