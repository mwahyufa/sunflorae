import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X, ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { chapters } from "@/lib/scrapbook";
import { scrapbookQuery } from "@/lib/scrapbook";
import { useQuery } from "@tanstack/react-query";
import { MusicControl } from "./music";
import { Botanical } from "./botanical";
import { Butterfly } from "./butterfly";

export function JournalShell({ children }: { children: React.ReactNode }) {
  const { data } = useQuery({ ...scrapbookQuery, enabled: false });
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const settings = hydrated ? data?.site_settings[0] : undefined;
  const [menu, setMenu] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <div className="scrapbook-world">
      <header className="journal-header">
        <Link to="/" className="wordmark">
          {settings?.site_title?.toLowerCase() ?? "dear rae"}
          <span>{settings?.tagline?.toUpperCase() ?? "A LITTLE WORLD, JUST FOR YOU"}</span>
        </Link>
        <span className="header-dedication">A collection of little things, with love & care</span>
        <div className="header-tools">
          <MusicControl />
          <Button
            variant="tool"
            size="icon"
            onClick={() => setMenu(!menu)}
            aria-label={menu ? "Close the page index" : "Open the page index"}
            aria-expanded={menu}
            title="The page index"
          >
            {menu ? <X /> : <Menu />}
          </Button>
        </div>
      </header>
      {menu && (
        <nav className="page-index" aria-label="Scrapbook pages">
          <p className="handwriting">Let’s find a little page…</p>
          <Link to="/" onClick={() => setMenu(false)}>
            <span>00</span>The envelope
          </Link>
          {chapters.map((c, i) => (
            <Link
              key={c.path}
              to={c.path}
              onClick={() => setMenu(false)}
              data-active={path === c.path}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              {c.short}
              <ArrowRight size={15} />
            </Link>
          ))}
          <Link to="/gallery" onClick={() => setMenu(false)} className="editor-link">
            Her private gallery
          </Link>
          <Link to="/admin" onClick={() => setMenu(false)} className="editor-link">
            Private editor
          </Link>
        </nav>
      )}
      {children}
      <footer className="journal-footer">
        <span>Made with care, especially for Rae.</span>
        <Butterfly className="footer-butterfly butterfly-ink" />
        <span>A little world worth keeping.</span>
      </footer>
    </div>
  );
}

export function ChapterLayout({ index, children }: { index: number; children: React.ReactNode }) {
  const chapter = chapters[index];
  if (!chapter) return null;
  const previous = chapters[index - 1];
  const next = chapters[index + 1];
  return (
    <main className="chapter-page">
      <div className="chapter-heading">
        <span className="eyebrow">
          PAGE {String(index + 1).padStart(2, "0")} · A LITTLE WORLD JUST FOR YOU
        </span>
        <h1>{chapter.title}</h1>
        <p>{chapter.subtitle}</p>
        <div className="heading-ornament">
          <span />
          <Butterfly className="heading-butterfly" />
          <span />
        </div>
      </div>
      <div className="chapter-content">{children}</div>
      <nav className="page-turns" aria-label="Turn the page">
        <Button variant="ink" asChild>
          <Link to={previous?.path ?? "/"}>
            <ArrowLeft />
            {previous?.short ?? "The envelope"}
          </Link>
        </Button>
        <span>
          <BookOpen size={16} />
          {String(index + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}
        </span>
        {next ? (
          <Button variant="ink" asChild>
            <Link to={next.path}>
              {next.short}
              <ArrowRight />
            </Link>
          </Button>
        ) : (
          <Button variant="ink" asChild>
            <Link to="/">
              The beginning
              <ArrowRight />
            </Link>
          </Button>
        )}
      </nav>
    </main>
  );
}

export function PaperNote({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`paper-note ${className}`}>
      <div className="paper-tape" />
      <Botanical className="note-flower" />
      <Butterfly className="note-butterfly" tone="sage" />
      {children}
    </div>
  );
}
