import { createFileRoute } from "@tanstack/react-router";
import { scrapbookQuery } from "@/lib/scrapbook";
import { SurprisesPage } from "@/components/scrapbook/pages";

export const Route = createFileRoute("/surprises")({
  loader: ({ context }) => context.queryClient.ensureQueryData(scrapbookQuery),
  head: () => ({
    meta: [
      { title: "Dear Rae — Secret Little Surprises" },
      {
        name: "description",
        content: "Open a collection of little envelopes, each holding a thoughtful surprise.",
      },
      { property: "og:title", content: "Dear Rae — Secret Little Surprises" },
      {
        property: "og:description",
        content: "Open a collection of little envelopes, each holding a thoughtful surprise.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SurprisesPage,
});
