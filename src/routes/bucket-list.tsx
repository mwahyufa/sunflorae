import { createFileRoute } from "@tanstack/react-router";
import { scrapbookQuery } from "@/lib/scrapbook";
import { BucketPage } from "@/components/scrapbook/pages";

export const Route = createFileRoute("/bucket-list")({
  loader: ({ context }) => context.queryClient.ensureQueryData(scrapbookQuery),
  head: () => ({
    meta: [
      { title: "Dear Rae — Maybe Someday" },
      {
        name: "description",
        content:
          "A collection of unhurried possibilities: coffee, books, sunsets, and little adventures.",
      },
      { property: "og:title", content: "Dear Rae — Maybe Someday" },
      {
        property: "og:description",
        content:
          "A collection of unhurried possibilities: coffee, books, sunsets, and little adventures.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BucketPage,
});
