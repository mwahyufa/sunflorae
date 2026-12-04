import { createFileRoute } from "@tanstack/react-router";
import { scrapbookQuery } from "@/lib/scrapbook";
import { FinalPage } from "@/components/scrapbook/pages";

export const Route = createFileRoute("/final")({
  loader: ({ context }) => context.queryClient.ensureQueryData(scrapbookQuery),
  head: () => ({
    meta: [
      { title: "Dear Rae — One Last Little Note" },
      {
        name: "description",
        content: "One final handwritten letter, made with warmth and care especially for Rae.",
      },
      { property: "og:title", content: "Dear Rae — One Last Little Note" },
      {
        property: "og:description",
        content: "One final handwritten letter, made with warmth and care especially for Rae.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FinalPage,
});
