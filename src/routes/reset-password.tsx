import { createFileRoute } from "@tanstack/react-router";
import { ResetPasswordPage } from "@/components/scrapbook/editor";
export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Dear Rae — Reset Your Editor Password" },
      { name: "description", content: "Set a fresh password for your private scrapbook editor." },
      { property: "og:title", content: "Dear Rae — Reset Your Editor Password" },
      { property: "og:description", content: "A fresh password for your private little desk." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: ResetPasswordPage,
});
