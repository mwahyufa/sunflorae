import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { GalleryItem } from "./gallery";

export const getGallery = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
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
      context,
      data,
    }): Promise<{ items: GalleryItem[]; next: { created_at: string; id: string } | null }> => {
      setResponseHeader("Cache-Control", "private, no-store");
      const role = await context.supabase.rpc("has_role", {
        _user_id: context.userId,
        _role: "admin",
      });
      if (role.error || !role.data)
        throw new Error("This gallery is private to the scrapbook owner.");
      let query = context.supabase
        .from("gallery_items")
        .select("*", { count: "exact" })
        .eq("owner_id", context.userId)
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
        ? await context.supabase.storage.from("rae-gallery").createSignedUrls(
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
