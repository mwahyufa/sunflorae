import { createFileRoute } from "@tanstack/react-router";
import { scrapbookQuery } from "@/lib/scrapbook";
import { GardenPage } from "@/components/scrapbook/pages";

export const Route = createFileRoute("/garden")({
  loader: ({ context }) => context.queryClient.ensureQueryData(scrapbookQuery),
  head: () => ({
    meta: [
      { title: "Dear Rae — A Garden of Little Wishes" },
      {
        name: "description",
        content: "A botanical garden with gentle wishes tucked inside every flower.",
      },
      { property: "og:title", content: "Dear Rae — A Garden of Little Wishes" },
      {
        property: "og:description",
        content: "A botanical garden with gentle wishes tucked inside every flower.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GardenPage,
});
