import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { GalleryItem } from "./gallery";

export const getGallery = createServerFn({ method: "GET" })
  .inputValidator((value) =>
    z
      .object({
        cursor: z
          .object({ created_at: z.string().datetime({ offset: true }), id: z.string().uuid() })
          .nullable(),
      })
      .parse(value),
  )
  .handler(
    async ({
      data,
    }): Promise<{ items: GalleryItem[]; next: { created_at: string; id: string } | null }> => {
      setResponseHeader("Cache-Control", "private, no-store");
      const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
      const client = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
        auth: { persistSession: false, autoRefreshToken: false },
        global: {
          fetch: (input, init) => {
            const headers = new Headers(init?.headers);
            if (headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
            headers.set("apikey", key);
            return fetch(input, { ...init, headers });
          },
        },
      });
      let query = client
        .from("gallery_items")
        .select("id,storage_path,filename,caption,mime_type,byte_size,created_at", {
          count: "exact",
        })
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(24);
      if (data.cursor)
        query = query.or(
          `created_at.lt.${data.cursor.created_at},and(created_at.eq.${data.cursor.created_at},id.lt.${data.cursor.id})`,
        );
      const result = await query;
      if (result.error) throw new Error("Your gallery could not be opened. Please try again.");
      const rows = result.data ?? [];
      const signed = rows.length
        ? await client.storage.from("rae-gallery").createSignedUrls(
            rows.map((row) => row.storage_path),
            3600,
          )
        : null;
      if (signed?.error) throw new Error("Your originals could not be opened. Please try again.");
      const publicOrigin = import.meta.env["VITE_SUPABASE_URL"];
      const urls = new Map(
        signed?.data?.map((item) => {
          let url = item.signedUrl;
          if (url && publicOrigin) {
            const parsed = new URL(url);
            url = publicOrigin.replace(/\/$/, "") + parsed.pathname + parsed.search;
          }
          return [item.path, url];
        }) ?? [],
      );
      const last = rows.at(-1);
      return {
        items: rows.map((row) => ({ ...row, url: urls.get(row.storage_path) ?? null })),
        next:
          last && rows.length < (result.count ?? rows.length)
            ? { created_at: last.created_at, id: last.id }
            : null,
      };
    },
  );
