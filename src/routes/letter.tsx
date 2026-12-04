import { createFileRoute } from "@tanstack/react-router";
import { scrapbookQuery } from "@/lib/scrapbook";
import { LetterPage } from "@/components/scrapbook/pages";

export const Route = createFileRoute("/letter")({
  loader: ({ context }) => context.queryClient.ensureQueryData(scrapbookQuery),
  head: () => ({
    meta: [
      { title: "Dear Rae — A Letter for You" },
      { name: "description", content: "A thoughtful handwritten letter to read slowly and keep." },
      { property: "og:title", content: "Dear Rae — A Letter for You" },
      {
        property: "og:description",
        content: "A thoughtful handwritten letter to read slowly and keep.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LetterPage,
});
