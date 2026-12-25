import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SearchOutcome } from "./watch";
import { lookUpTitles } from "./watch.server";

/** Public film and series lookup; it returns only public catalogue details. */
export const searchTitles = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ q: z.string().trim().min(2).max(80) }).parse(d))
  .handler(async ({ data }): Promise<SearchOutcome> => lookUpTitles(data.q));
