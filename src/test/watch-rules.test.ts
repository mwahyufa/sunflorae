import { describe, expect, it } from "vitest";
import {
  planAdd,
  planRemove,
  watchedChanges,
  watchedTogether,
  watchlist,
  type TitleCandidate,
  type WatchTitle,
} from "@/lib/watch";

function row(over: Partial<WatchTitle>): WatchTitle {
  return {
    id: "a",
    title: "Little Women",
    release_year: 2019,
    media_type: "movie",
    poster_url: null,
    external_id: null,
    is_watched: false,
    on_watchlist: true,
    watched_at: null,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...over,
  };
}
function candidate(over: Partial<TitleCandidate>): TitleCandidate {
  return {
    title: "Little Women",
    releaseYear: 2019,
    mediaType: "movie",
    posterUrl: null,
    externalId: null,
    ...over,
  };
}

describe("Shared watchlist rules", () => {
  it("adds any title that is not saved yet", () => {
    expect(planAdd([row({})], candidate({ title: "Emma", releaseYear: 2020 }))).toEqual({
      kind: "insert",
    });
  });
  it("never saves the same title twice", () => {
    expect(planAdd([row({})], candidate({ title: "  little women " })).kind).toBe("already-listed");
    expect(
      planAdd([row({ external_id: "tt1" })], candidate({ title: "Renamed", externalId: "tt1" }))
        .kind,
    ).toBe("already-listed");
  });
  it("treats a different year as a different title", () => {
    expect(planAdd([row({})], candidate({ releaseYear: 1994 })).kind).toBe("insert");
  });
  it("puts a watched title back on the watchlist without copying it", () => {
    const watched = row({ id: "w", is_watched: true, on_watchlist: false });
    expect(planAdd([watched], candidate({}))).toEqual({ kind: "relist", id: "w" });
  });
  it("keeps a watched title in the collection when it leaves the watchlist", () => {
    expect(planRemove({ is_watched: true })).toBe("unlist");
    expect(planRemove({ is_watched: false })).toBe("delete");
  });
  it("moves a finished title from the watchlist to the watched collection", () => {
    const finished = { ...row({}), ...watchedChanges(new Date("2026-12-25T10:00:00Z")) };
    expect(watchlist([finished])).toEqual([]);
    expect(watchedTogether([finished]).map((r) => r.id)).toEqual(["a"]);
  });
});
