CREATE TABLE public.watch_titles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 200),
  release_year integer CHECK (release_year IS NULL OR release_year BETWEEN 1880 AND 2100),
  media_type text NOT NULL DEFAULT 'movie' CHECK (media_type IN ('movie', 'tv')),
  poster_url text CHECK (poster_url IS NULL OR (poster_url LIKE 'https://%' AND char_length(poster_url) <= 600)),
  external_id text CHECK (external_id IS NULL OR char_length(external_id) <= 60),
  is_watched boolean NOT NULL DEFAULT false,
  on_watchlist boolean NOT NULL DEFAULT true,
  watched_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT watch_titles_listed CHECK (is_watched OR on_watchlist)
);
CREATE UNIQUE INDEX watch_titles_unique_title ON public.watch_titles (lower(btrim(title)), coalesce(release_year, 0));

GRANT SELECT ON public.watch_titles TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.watch_titles TO authenticated;
GRANT ALL ON public.watch_titles TO service_role;

ALTER TABLE public.watch_titles ENABLE ROW LEVEL SECURITY;

CREATE POLICY public_read ON public.watch_titles FOR SELECT TO anon USING (true);
CREATE POLICY editor_read ON public.watch_titles FOR SELECT TO authenticated USING (true);
CREATE POLICY editor_insert ON public.watch_titles FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY editor_update ON public.watch_titles FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
CREATE POLICY editor_delete ON public.watch_titles FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

CREATE TRIGGER watch_titles_touch_updated_at BEFORE UPDATE ON public.watch_titles
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

INSERT INTO public.watch_titles (title, release_year, media_type, poster_url, external_id, is_watched, on_watchlist, watched_at) VALUES
  ('Supergirl', 2026, 'movie', 'https://m.media-amazon.com/images/M/MV5BNWQzNjU2MDMtNzgxOS00YzcxLWE2YjYtMzY3OTAyOGJlMmQ5XkEyXkFqcGc@._V1_QL75_UX500_.jpg', 'tt8814476', true, false, now() - interval '6 minutes'),
  ('Pride & Prejudice', 2005, 'movie', 'https://m.media-amazon.com/images/M/MV5BMmZiNTU4N2UtNjAwOS00MmMwLTkwOTUtMWZhZTliZDg1ZjM2XkEyXkFqcGc@._V1_QL75_UX500_.jpg', 'tt0414387', true, false, now() - interval '5 minutes'),
  ('Anne with an E', 2017, 'tv', 'https://m.media-amazon.com/images/M/MV5BZWUzZGM1OTYtMWUyNS00NTBmLTg1YTMtOTllMWFmYjk2NGU2XkEyXkFqcGc@._V1_QL75_UX500_.jpg', 'tt5421602', true, false, now() - interval '4 minutes'),
  ('Frankenstein', 2025, 'movie', 'https://m.media-amazon.com/images/M/MV5BYzYzNDYxMTQtMTU4OS00MTdlLThhMTQtZjI4NGJmMTZmNmRiXkEyXkFqcGc@._V1_QL75_UX500_.jpg', 'tt1312221', true, false, now() - interval '3 minutes'),
  ('The Odyssey', 2026, 'movie', 'https://m.media-amazon.com/images/M/MV5BNTcyNmJlZmQtNDUwYy00NDBjLTg1NGQtYTY2Y2UxMWM3NmI1XkEyXkFqcGc@._V1_QL75_UX500_.jpg', 'tt33764258', true, false, now() - interval '2 minutes'),
  ('Spider-Man: Brand New Day', 2026, 'movie', 'https://m.media-amazon.com/images/M/MV5BOWNjYWM3NWItOGE0ZS00MWRjLThiZWEtYjc4ZmNmMmU5ZTVmXkEyXkFqcGc@._V1_QL75_UX500_.jpg', 'tt22084616', true, false, now() - interval '1 minute');