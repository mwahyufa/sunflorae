import { createFileRoute } from "@tanstack/react-router";
import { scrapbookQuery } from "@/lib/scrapbook";
import { WelcomePage } from "@/components/scrapbook/pages";

export const Route = createFileRoute("/welcome")({
  loader: ({ context }) => context.queryClient.ensureQueryData(scrapbookQuery),
  head: () => ({
    meta: [
      { title: "Dear Rae — The First Page" },
      {
        name: "description",
        content:
          "Step into a handmade collection of little letters, flowers, and wishes, especially for Rae.",
      },
      { property: "og:title", content: "Dear Rae — The First Page" },
      {
        property: "og:description",
        content:
          "Step into a handmade collection of little letters, flowers, and wishes, especially for Rae.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WelcomePage,
});
