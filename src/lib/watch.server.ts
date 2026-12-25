import { z } from "zod";
import type { TitleCandidate } from "./watch";

const imdbItem = z.object({
  id: z.string(),
  l: z.string(),
  y: z.number().optional(),
  qid: z.string().optional(),
  i: z.object({ imageUrl: z.string() }).optional(),
});
const imdbKinds: Record<string, "movie" | "tv"> = {
  movie: "movie",
  tvMovie: "movie",
  tvSeries: "tv",
  tvMiniSeries: "tv",
};
const tvmazeItem = z.object({
  show: z.object({
    id: z.number(),
    name: z.string(),
    premiered: z.string().nullable().optional(),
    image: z.object({ medium: z.string() }).nullable().optional(),
  }),
});

function safePoster(url: string | undefined) {
  if (!url || !url.startsWith("https://") || url.length > 600) return null;
  return url;
}

async function readJson(url: string): Promise<unknown> {
  const response = await fetch(url, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error(`Title lookup answered ${response.status}`);
  return response.json();
}

async function fromImdb(query: string): Promise<TitleCandidate[]> {
  const body = z
    .object({ d: z.array(z.unknown()).optional() })
    .parse(
      await readJson(
        `https://v3.sg.media-imdb.com/suggestion/x/${encodeURIComponent(query.toLowerCase())}.json`,
      ),
    );
  const results: TitleCandidate[] = [];
  for (const raw of body.d ?? []) {
    const item = imdbItem.safeParse(raw);
    if (!item.success) continue;
    const mediaType = imdbKinds[item.data.qid ?? ""];
    if (!mediaType || !item.data.id.startsWith("tt")) continue;
    results.push({
      title: item.data.l.slice(0, 200),
      releaseYear: item.data.y ?? null,
      mediaType,
      // Ask the image host for a poster-sized copy instead of the full-size original.
      posterUrl: safePoster(
        item.data.i?.imageUrl.replace(/\._V1_.*\.jpg$/, "._V1_QL75_UX500_.jpg"),
      ),
      externalId: item.data.id,
    });
  }
  return results;
}

async function fromTvmaze(query: string): Promise<TitleCandidate[]> {
  const body = z
    .array(z.unknown())
    .parse(await readJson(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`));
  const results: TitleCandidate[] = [];
  for (const raw of body) {
    const item = tvmazeItem.safeParse(raw);
    if (!item.success) continue;
    const year = Number(item.data.show.premiered?.slice(0, 4));
    results.push({
      title: item.data.show.name.slice(0, 200),
      releaseYear: Number.isInteger(year) && year > 1880 ? year : null,
      mediaType: "tv",
      posterUrl: safePoster(item.data.show.image?.medium),
      externalId: `tvmaze:${item.data.show.id}`,
    });
  }
  return results;
}

export async function lookUpTitles(query: string) {
  try {
    const results = await fromImdb(query);
    if (results.length) return { results: results.slice(0, 8), unavailable: false };
  } catch (error) {
    console.error("Film lookup failed", error);
  }
  try {
    return { results: (await fromTvmaze(query)).slice(0, 8), unavailable: false };
  } catch (error) {
    console.error("Series lookup failed", error);
    return { results: [], unavailable: true };
  }
}
