import { createFileRoute } from "@tanstack/react-router";
import { scrapbookQuery } from "@/lib/scrapbook";
import { MoviesPage } from "@/components/scrapbook/movies";

export const Route = createFileRoute("/movies")({
  loader: ({ context }) => context.queryClient.ensureQueryData(scrapbookQuery),
  head: () => ({
    meta: [
      { title: "Dear Rae — Movies & TV Shows We’ve Watched Together" },
      {
        name: "description",
        content: "A little shared library of the stories we’ve watched and the ones still to come.",
      },
      { property: "og:title", content: "Dear Rae — Movies & TV Shows We’ve Watched Together" },
      {
        property: "og:description",
        content: "A little shared library of the stories we’ve watched and the ones still to come.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MoviesPage,
});
