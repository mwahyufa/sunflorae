import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Bookmark, BookmarkCheck, Check, Plus, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useIsEditor } from "@/hooks/use-editor";
import { scrapbookQuery } from "@/lib/scrapbook";
import { searchTitles } from "@/lib/watch.functions";
import {
  findSaved,
  planAdd,
  planRemove,
  titleLabel,
  watchedChanges,
  watchedTogether,
  watchlist,
  type TitleCandidate,
  type WatchTitle,
} from "@/lib/watch";
import { Butterfly } from "./butterfly";
import { ChapterLayout } from "./journal";

type Action =
  | { kind: "add"; candidate: TitleCandidate }
  | { kind: "unlist"; row: WatchTitle }
  | { kind: "watched"; row: WatchTitle }
  | { kind: "forget"; row: WatchTitle };
type Outcome = { saved: WatchTitle | null; removedId: string | null; message: string };

const failed = "That change couldn’t be saved. Please try again.";

async function applyAction(action: Action, library: WatchTitle[]): Promise<Outcome> {
  if (action.kind === "add") {
    const candidate = action.candidate;
    const plan = planAdd(library, candidate);
    if (plan.kind === "already-listed")
      return {
        saved: null,
        removedId: null,
        message: `${candidate.title} is already on our watchlist.`,
      };
    if (plan.kind === "relist") {
      const result = await supabase
        .from("watch_titles")
        .update({ on_watchlist: true })
        .eq("id", plan.id)
        .select()
        .maybeSingle();
      if (result.error || !result.data) throw new Error(failed);
      return {
        saved: result.data,
        removedId: null,
        message: `${result.data.title} is on our watchlist.`,
      };
    }
    const result = await supabase
      .from("watch_titles")
      .insert({
        title: candidate.title.trim(),
        release_year: candidate.releaseYear,
        media_type: candidate.mediaType,
        poster_url: candidate.posterUrl,
        external_id: candidate.externalId,
      })
      .select()
      .maybeSingle();
    if (result.error?.code === "23505")
      throw new Error(`${candidate.title} is already in our little library.`);
    if (result.error || !result.data) throw new Error(failed);
    return {
      saved: result.data,
      removedId: null,
      message: `${result.data.title} is on our watchlist.`,
    };
  }
  const row = action.row;
  if (action.kind === "watched" || (action.kind === "unlist" && planRemove(row) === "unlist")) {
    const result = await supabase
      .from("watch_titles")
      .update(action.kind === "watched" ? watchedChanges(new Date()) : { on_watchlist: false })
      .eq("id", row.id)
      .select()
      .maybeSingle();
    if (result.error || !result.data) throw new Error(failed);
    return {
      saved: result.data,
      removedId: null,
      message:
        action.kind === "watched"
          ? `${row.title} has joined the stories we’ve watched together.`
          : `${row.title} has left our watchlist.`,
    };
  }
  const result = await supabase.from("watch_titles").delete().eq("id", row.id).select("id");
  if (result.error || !result.data.length) throw new Error(failed);
  return {
    saved: null,
    removedId: row.id,
    message:
      action.kind === "forget"
        ? `${row.title} has been taken out of our collection.`
        : `${row.title} has left our watchlist.`,
  };
}

function Poster({ title, url }: { title: string; url: string | null }) {
  return url ? (
    <img
      src={url}
      alt={`${title} poster`}
      width={500}
      height={750}
      loading="lazy"
      referrerPolicy="no-referrer"
    />
  ) : (
    <div className="poster-blank">
      <Butterfly tone="gold" />
      <span className="handwriting">{title}</span>
    </div>
  );
}

function kind(mediaType: string) {
  return mediaType === "tv" ? "Series" : "Film";
}

export function MoviesPage() {
  const { data } = useSuspenseQuery(scrapbookQuery);
  const queryClient = useQueryClient();
  const isEditor = useIsEditor();
  const library = data.watch_titles;
  const watched = watchedTogether(library);
  const saved = watchlist(library);
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [term, setTerm] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setTerm(query.trim()), 350);
    return () => clearTimeout(timer);
  }, [query]);

  const search = useServerFn(searchTitles);
  const lookup = useQuery({
    queryKey: ["title-search", term.toLowerCase()],
    queryFn: () => search({ data: { q: term } }),
    enabled: isEditor && term.length >= 2,
    staleTime: 5 * 60_000,
  });
  const results = term.length >= 2 ? (lookup.data?.results ?? []) : [];

  const change = useMutation({
    mutationFn: (action: Action) => applyAction(action, library),
    onSuccess: (outcome) => {
      setStatus(outcome.message);
      queryClient.setQueryData(scrapbookQuery.queryKey, (old) => {
        if (!old) return old;
        const kept = old.watch_titles.filter(
          (row) => row.id !== outcome.removedId && row.id !== outcome.saved?.id,
        );
        return { ...old, watch_titles: outcome.saved ? [...kept, outcome.saved] : kept };
      });
      void queryClient.invalidateQueries({ queryKey: scrapbookQuery.queryKey });
    },
    onError: (error) => {
      setStatus(error instanceof Error ? error.message : failed);
      void queryClient.invalidateQueries({ queryKey: scrapbookQuery.queryKey });
    },
  });
  const busy = change.isPending;
  const typed: TitleCandidate = {
    title: term,
    releaseYear: null,
    mediaType: "movie",
    posterUrl: null,
    externalId: null,
  };
  const offerTyped =
    term.length >= 2 &&
    !lookup.isFetching &&
    !results.some((r) => r.title.toLowerCase() === term.toLowerCase());

  return (
    <ChapterLayout index={3}>
      <p className="library-intro handwriting">
        Watching something together is one of the little ways we enjoy spending time with each
        other.
      </p>

      <section className="library-section" aria-labelledby="watched-heading">
        <div className="library-heading">
          <span className="eyebrow">OUR LITTLE COLLECTION</span>
          <h2 id="watched-heading">Stories we’ve shared</h2>
          <p>
            {watched.length} {watched.length === 1 ? "story" : "stories"}, side by side
          </p>
        </div>
        <div className="poster-grid">
          {watched.map((row) => (
            <article className="poster-card" key={row.id}>
              <div className="poster-frame">
                <Poster title={row.title} url={row.poster_url} />
                {isEditor && (
                  <Button
                    variant="tool"
                    size="icon"
                    className="poster-bookmark"
                    aria-pressed={row.on_watchlist}
                    aria-label={
                      row.on_watchlist
                        ? `Remove ${titleLabel(row.title, row.release_year)} from our watchlist`
                        : `Add ${titleLabel(row.title, row.release_year)} to our watchlist`
                    }
                    title={row.on_watchlist ? "On our watchlist" : "Add to watchlist"}
                    disabled={busy}
                    onClick={() =>
                      change.mutate(
                        row.on_watchlist
                          ? { kind: "unlist", row }
                          : {
                              kind: "add",
                              candidate: {
                                title: row.title,
                                releaseYear: row.release_year,
                                mediaType: row.media_type === "tv" ? "tv" : "movie",
                                posterUrl: row.poster_url,
                                externalId: row.external_id,
                              },
                            },
                      )
                    }
                  >
                    {row.on_watchlist ? <BookmarkCheck /> : <Bookmark />}
                  </Button>
                )}
              </div>
              <h3>{row.title}</h3>
              <p className="poster-meta">
                {row.release_year ?? "Year to come"} · {kind(row.media_type)}
              </p>
              {isEditor && (
                <div className="poster-actions">
                  <Button
                    variant="ink"
                    aria-label={`Remove ${titleLabel(row.title, row.release_year)} from our collection`}
                    disabled={busy}
                    onClick={() => {
                      if (window.confirm(`Take ${row.title} out of the collection?`))
                        change.mutate({ kind: "forget", row });
                    }}
                  >
                    <X />
                    Remove
                  </Button>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="library-section watchlist-section" aria-labelledby="watchlist-heading">
        <div className="library-heading">
          <span className="eyebrow">FOR THE EVENINGS STILL TO COME</span>
          <h2 id="watchlist-heading">Our Watchlist</h2>
          <p>
            {saved.length
              ? `${saved.length} ${saved.length === 1 ? "story" : "stories"} waiting for the right evening`
              : "Whenever a story catches our eye"}
          </p>
        </div>

        {isEditor ? (
          <div className="library-search">
            <label htmlFor="title-search">Find a movie or TV show</label>
            <div className="library-search-field">
              <Search size={16} aria-hidden="true" />
              <input
                id="title-search"
                type="search"
                value={query}
                maxLength={80}
                autoComplete="off"
                placeholder="Search any film or series…"
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            {term.length >= 2 && (
              <div className="search-results" aria-live="polite">
                {lookup.isFetching && <p className="search-note">Looking through the shelves…</p>}
                {!lookup.isFetching && lookup.data?.unavailable && (
                  <p className="search-note">
                    The film search isn’t answering right now. You can still add the title as you
                    typed it.
                  </p>
                )}
                {!lookup.isFetching && lookup.isError && (
                  <p className="search-note">The search couldn’t finish. Please try again.</p>
                )}
                {results.map((candidate) => {
                  const match = findSaved(library, candidate);
                  const label = titleLabel(candidate.title, candidate.releaseYear);
                  return (
                    <div className="search-result" key={candidate.externalId ?? label}>
                      <div className="search-thumb">
                        <Poster title={candidate.title} url={candidate.posterUrl} />
                      </div>
                      <div className="search-words">
                        <h3>{candidate.title}</h3>
                        <p className="poster-meta">
                          {candidate.releaseYear ?? "Year to come"} · {kind(candidate.mediaType)}
                          {match?.is_watched && <span> · Watched together</span>}
                        </p>
                      </div>
                      {match?.on_watchlist ? (
                        <Button
                          variant="ink"
                          aria-label={`Remove ${label} from our watchlist`}
                          aria-pressed={true}
                          disabled={busy}
                          onClick={() => change.mutate({ kind: "unlist", row: match })}
                        >
                          <BookmarkCheck />
                          On our watchlist
                        </Button>
                      ) : (
                        <Button
                          variant="paper"
                          aria-label={`Add ${label} to our watchlist`}
                          disabled={busy}
                          onClick={() => change.mutate({ kind: "add", candidate })}
                        >
                          <Bookmark />
                          Add to watchlist
                        </Button>
                      )}
                    </div>
                  );
                })}
                {offerTyped && (
                  <Button
                    variant="ink"
                    className="search-typed"
                    disabled={busy}
                    onClick={() => change.mutate({ kind: "add", candidate: typed })}
                  >
                    <Plus />
                    Add “{term}” just as written
                  </Button>
                )}
              </div>
            )}
          </div>
        ) : (
          <p className="library-signin">
            Adding to the library? <Link to="/admin">Sign in at the private desk</Link> first.
          </p>
        )}

        <p role="status" className="library-status">
          {status}
        </p>

        {saved.length === 0 ? (
          <div className="watchlist-empty">
            <Butterfly tone="sage" />
            <p className="handwriting">Nothing saved yet. There’s no hurry.</p>
          </div>
        ) : (
          <div className="poster-grid">
            {saved.map((row) => (
              <article className="poster-card" key={row.id}>
                <div className="poster-frame">
                  <Poster title={row.title} url={row.poster_url} />
                </div>
                <h3>{row.title}</h3>
                <p className="poster-meta">
                  {row.release_year ?? "Year to come"} · {kind(row.media_type)}
                </p>
                {isEditor && (
                  <div className="poster-actions">
                    {!row.is_watched && (
                      <Button
                        variant="ink"
                        aria-label={`Mark ${titleLabel(row.title, row.release_year)} as watched together`}
                        disabled={busy}
                        onClick={() => change.mutate({ kind: "watched", row })}
                      >
                        <Check />
                        We watched it
                      </Button>
                    )}
                    <Button
                      variant="ink"
                      aria-label={`Remove ${titleLabel(row.title, row.release_year)} from our watchlist`}
                      disabled={busy}
                      onClick={() => change.mutate({ kind: "unlist", row })}
                    >
                      <X />
                      Remove
                    </Button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </ChapterLayout>
  );
}
