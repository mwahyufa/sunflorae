import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { Content } from "./scrapbook";

export const getScrapbook = createServerFn({ method: "GET" }).handler(
  async (): Promise<Content> => {
    const url = process.env["SUPABASE_URL"];
    const key =
      process.env["SUPABASE_PUBLISHABLE_KEY"] ?? import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) throw new Error("The scrapbook is resting. Please try again shortly.");
    const client = createClient<Database>(url, key, {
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
    const [settings, letters, reasons, memories, flowers, comfort, bucket, surprises] =
      await Promise.all([
        client.from("site_settings").select("*").eq("is_published", true).order("display_order"),
        client.from("love_letters").select("*").eq("is_published", true).order("display_order"),
        client.from("love_reasons").select("*").eq("is_published", true).order("display_order"),
        client.from("memories").select("*").eq("is_published", true).order("display_order"),
        client.from("flowers").select("*").eq("is_published", true).order("display_order"),
        client.from("comfort_notes").select("*").eq("is_published", true).order("display_order"),
        client.from("bucket_list").select("*").eq("is_published", true).order("display_order"),
        client.from("surprises").select("*").eq("is_published", true).order("display_order"),
      ]);
    const failed = [settings, letters, reasons, memories, flowers, comfort, bucket, surprises].find(
      (r) => r.error,
    );
    if (failed?.error)
      throw new Error("These pages couldn’t be opened just now. Please try again.");
    const signedMemories = await Promise.all(
      (memories.data ?? []).map(async (memory) => {
        if (!memory.image_url || memory.image_url.startsWith("https://")) return memory;
        // Privileged signing is limited to memory rows already verified as published by RLS.
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const signed = await supabaseAdmin.storage
          .from("scrapbook-photos")
          .createSignedUrl(memory.image_url, 3600);
        return { ...memory, image_url: signed.data?.signedUrl ?? null };
      }),
    );
    return {
      site_settings: settings.data ?? [],
      love_letters: letters.data ?? [],
      love_reasons: reasons.data ?? [],
      memories: signedMemories,
      flowers: flowers.data ?? [],
      comfort_notes: comfort.data ?? [],
      bucket_list: bucket.data ?? [],
      surprises: surprises.data ?? [],
    };
  },
);
