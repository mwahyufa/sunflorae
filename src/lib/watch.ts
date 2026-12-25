import type { Database } from "@/integrations/supabase/types";

export type WatchTitle = Database["public"]["Tables"]["watch_titles"]["Row"];
export type TitleCandidate = {
  title: string;
  releaseYear: number | null;
  mediaType: "movie" | "tv";
  posterUrl: string | null;
  externalId: string | null;
};
export type SearchOutcome = { results: TitleCandidate[]; unavailable: boolean };

/** One title and year can be saved only once, however it is capitalised or spaced. */
export function titleKey(title: string, year: number | null) {
  return `${title.trim().toLowerCase()}|${year ?? 0}`;
}

export function findSaved(library: WatchTitle[], candidate: TitleCandidate) {
  return library.find(
    (row) =>
      (candidate.externalId !== null && row.external_id === candidate.externalId) ||
      titleKey(row.title, row.release_year) === titleKey(candidate.title, candidate.releaseYear),
  );
}

export type AddPlan =
  { kind: "insert" } | { kind: "relist"; id: string } | { kind: "already-listed"; id: string };

/** Adding never creates a second copy: a saved title is put back on the watchlist instead. */
export function planAdd(library: WatchTitle[], candidate: TitleCandidate): AddPlan {
  const saved = findSaved(library, candidate);
  if (!saved) return { kind: "insert" };
  return saved.on_watchlist
    ? { kind: "already-listed", id: saved.id }
    : { kind: "relist", id: saved.id };
}

/** A title we have already watched stays in that collection when it leaves the watchlist. */
export function planRemove(row: Pick<WatchTitle, "is_watched">): "delete" | "unlist" {
  return row.is_watched ? "unlist" : "delete";
}

/** Finishing a title moves it from the watchlist into the watched collection. */
export function watchedChanges(now: Date) {
  return { is_watched: true, on_watchlist: false, watched_at: now.toISOString() };
}

export function watchedTogether(library: WatchTitle[]) {
  return library
    .filter((row) => row.is_watched)
    .sort((a, b) => (a.watched_at ?? a.created_at).localeCompare(b.watched_at ?? b.created_at));
}

export function watchlist(library: WatchTitle[]) {
  return library.filter((row) => row.on_watchlist);
}

export function titleLabel(title: string, year: number | null) {
  return year ? `${title} (${year})` : title;
}
