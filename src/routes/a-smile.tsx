import { createFileRoute, redirect } from "@tanstack/react-router";

// This page was retired; old links land on the first page instead of a dead end.
export const Route = createFileRoute("/a-smile")({
  beforeLoad: () => {
    throw redirect({ to: "/welcome", statusCode: 301 });
  },
});
