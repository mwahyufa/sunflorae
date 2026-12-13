import { useEffect, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Download,
  Heart,
  Shuffle,
  Sparkles,
  Sun,
  Moon,
  Coffee,
  Smile,
  Leaf,
  Camera,
  X,
  MapPin,
} from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import { scrapbookQuery, chapters } from "@/lib/scrapbook";
import welcomePhotoAsset from "@/assets/rae-welcome-portrait.jpg.asset.json";
import { Botanical, GardenFlower } from "./botanical";
import { Envelope } from "./envelope";
import { Butterfly } from "./butterfly";
import { ChapterLayout, PaperNote } from "./journal";

export function OpeningPage() {
  const { data } = useSuspenseQuery(scrapbookQuery);
  const name = data.site_settings[0]?.recipient_name ?? "Rae";
  const navigate = useNavigate();
  const [opening, setOpening] = useState(false);
  useEffect(() => {
    if (!opening) return;
    const t = setTimeout(
      () => void navigate({ to: "/welcome" }),
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1150,
    );
    return () => clearTimeout(t);
  }, [opening, navigate]);
  return (
    <main>
      <section className="opening-page">
        <div className="opening-topline">
          <span>AN UNEXPECTED LITTLE GIFT</span>
          <span>NO OCCASION NEEDED</span>
        </div>
        <Botanical className="opening-botanical-left" />
        <Botanical className="opening-botanical-right" variety={1} />
        <Butterfly className="opening-butterfly-left butterfly-alight" tone="sage" />
        <Butterfly className="opening-butterfly-right butterfly-alight" />
        <Butterfly className="opening-butterfly-low" tone="gold" />
        <div className="opening-intro">
          <p className="handwriting intro-note">A little thought. A lot of care.</p>
          <h1>
            Something little,
            <br />
            <em>just for you.</em>
          </h1>
          <p>
            A few words, a few wishes, and a little world
            <br className="desktop-break" /> I made especially for you, {name}.
          </p>
        </div>
        <div className="envelope-scene">
          <span className="handwriting envelope-annotation">
            a little something inside…<span>↘</span>
          </span>
          <Envelope name={name} opening={opening} />
          <div className="care-stamp">
            <span>MADE WITH</span>
            <Butterfly className="butterfly-ink" />
            <span>THOUGHT & CARE</span>
          </div>
        </div>
        <div className="opening-actions">
          <Button variant="paper" onClick={() => setOpening(true)} disabled={opening}>
            {opening ? "Opening your little world…" : "Open your little world"}
            <ArrowRight size={17} />
          </Button>
          <Button variant="ink" asChild>
            <Link to="/welcome">Skip the little animation</Link>
          </Button>
        </div>
        <div className="opening-bottomline">
          <span>FOR {name.toUpperCase()}, WITH WARMTH</span>
          <span>TAKE YOUR TIME. THIS IS YOURS.</span>
        </div>
      </section>
      <div className="first-page-hint">
        <Butterfly className="hint-butterfly" tone="sage" />
        <p>Some things are better when they’re made just for you.</p>
        <span className="handwriting">This is one of them.</span>
      </div>
    </main>
  );
}

export function WelcomePage() {
  const { data } = useSuspenseQuery(scrapbookQuery);
  const name = data.site_settings[0]?.recipient_name ?? "Rae";
  return (
    <ChapterLayout index={0}>
      <div className="welcome-collage">
        <div className="welcome-words">
          <span className="eyebrow">TO SOMEONE PRETTY SPECIAL</span>
          <h2>Dear {name},</h2>
          <p>
            I made this little corner of the internet just for you. No special occasion, no big
            reason. Just a little something to remind you that you are appreciated.
          </p>
          <p className="handwriting">Nothing to rush. Just a little world to wander.</p>
          <Button variant="paper" asChild>
            <Link to="/letter">
              Let’s turn the pages
              <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="polaroid welcome-photo">
          <div className="paper-tape" />
          <img
            src={welcomePhotoAsset.url}
            alt="A smiling portrait in front of a colourful wall of doodles"
            width={2000}
            height={2000}
            fetchPriority="high"
          />
          <p className="handwriting">a little beauty in the ordinary</p>
          <Botanical className="polaroid-botanical" />
          <Butterfly className="polaroid-butterfly" />
        </div>
      </div>
      <nav className="chapter-directory" aria-label="Your little collection">
        <span className="eyebrow">BETWEEN THESE PAGES</span>
        {chapters.slice(1).map((c, i) => (
          <Link to={c.path} key={c.path}>
            <span className="handwriting">{String(i + 2).padStart(2, "0")}</span>
            <span>{c.short}</span>
            <ArrowRight size={15} />
          </Link>
        ))}
      </nav>
    </ChapterLayout>
  );
}

export function LetterPage() {
  const { data } = useSuspenseQuery(scrapbookQuery);
  const letter = data.love_letters.find((l) => l.display_order === 0);
  const text = letter?.content ?? "A little letter is on its way.";
  const [length, setLength] = useState(0);
  useEffect(() => {
    setLength(0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLength(text.length);
      return;
    }
    const t = setInterval(() => setLength((n) => Math.min(text.length, n + 8)), 24);
    return () => clearInterval(t);
  }, [text]);
  function save() {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "A-letter-for-Rae.txt";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <ChapterLayout index={1}>
      <PaperNote className="letter-paper">
        <span className="eyebrow">A NOTE, JUST FOR YOU</span>
        <div className="letter-text typewriter-letter">
          <span className="letter-sizing" aria-hidden="true">
            {text}
          </span>
          <span className="letter-visible">
            {text.slice(0, length)}
            {length < text.length && <span className="ink-cursor">|</span>}
          </span>
        </div>
        <div className="letter-actions">
          {length < text.length && (
            <Button variant="ink" onClick={() => setLength(text.length)}>
              Read the whole letter
            </Button>
          )}
          <Button variant="ink" onClick={save}>
            <Download />
            Keep this letter
          </Button>
        </div>
      </PaperNote>
    </ChapterLayout>
  );
}

export function ReasonsPage() {
  const { data } = useSuspenseQuery(scrapbookQuery);
  const [category, setCategory] = useState("All little things");
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [seen, setSeen] = useState<string[]>([]);
  const reasons = data.love_reasons.filter(
    (r) => category === "All little things" || r.category === category,
  );
  const reason = reasons[index % Math.max(reasons.length, 1)];
  function reveal() {
    if (!reason) return;
    setRevealed(true);
    setSeen((s) => (s.includes(reason.id) ? s : [...s, reason.id]));
  }
  function advance(random = false) {
    setIndex(
      random
        ? Math.floor(Math.random() * reasons.length)
        : (index + 1) % Math.max(reasons.length, 1),
    );
    setRevealed(false);
  }
  return (
    <ChapterLayout index={2}>
      <div className="reason-toolbar">
        <label className="eyebrow" htmlFor="category">
          A LITTLE COLLECTION
        </label>
        <select
          id="category"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setIndex(0);
            setRevealed(false);
          }}
        >
          {["All little things", ...new Set(data.love_reasons.map((r) => r.category))].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="reason-wrap">
        <Botanical className="reason-botanical" />
        <Button
          variant="tool"
          className={`reason-card ${revealed ? "reason-revealed" : ""}`}
          onClick={reveal}
          aria-label={revealed ? "Revealed reason" : "Reveal this little reason"}
        >
          <span className="handwriting reason-number">
            No. {String(reason?.display_order ?? 0).padStart(3, "0")}
          </span>
          <span className="reason-message">
            {revealed
              ? (reason?.message ?? "More little notes are on their way.")
              : "A little thing worth remembering…"}
          </span>
          <span className="reason-invitation">
            {revealed ? reason?.category : "Turn this little note over"}
            <Heart size={15} />
          </span>
        </Button>
      </div>
      <div className="reason-controls">
        <Button variant="ink" onClick={() => advance(true)} disabled={!reasons.length}>
          <Shuffle />A random little reason
        </Button>
        <Button variant="paper" onClick={() => advance()} disabled={!reasons.length}>
          The next little thing
          <ArrowRight />
        </Button>
      </div>
      <p className="collection-progress">
        {seen.length} of {data.love_reasons.length} little notes discovered
      </p>
      <progress
        value={seen.length}
        max={data.love_reasons.length || 1}
        aria-label="Reasons discovered"
      />
      <p className="sample-caption">A collection of gentle sample notes, ready to make personal.</p>
    </ChapterLayout>
  );
}

export function MemoriesPage() {
  const { data } = useSuspenseQuery(scrapbookQuery);
  const [active, setActive] = useState<number | null>(null);
  const memory = active === null ? undefined : data.memories[active];
  return (
    <ChapterLayout index={3}>
      {data.memories.length === 0 ? (
        <div className="memory-empty">
          <div className="empty-polaroid">
            <div className="paper-tape" />
            <div className="empty-photo">
              <Camera size={40} strokeWidth={1} />
              <span className="handwriting">a moment, yet to be made</span>
            </div>
            <p className="handwriting">Leaving a little room for us.</p>
          </div>
          <h2>The pages are still unwritten.</h2>
          <p>
            No made-up stories. No borrowed memories.
            <br />
            Just a little space for the moments that come naturally.
          </p>
          <Botanical className="memory-botanical" />
        </div>
      ) : (
        <div className="memory-grid">
          {data.memories.map((m, i) => (
            <Button
              variant="tool"
              className="polaroid memory-card"
              key={m.id}
              onClick={() => setActive(i)}
            >
              {m.image_url ? (
                <img src={m.image_url} alt={m.title} loading="lazy" />
              ) : (
                <div className="empty-photo">
                  <Camera />
                </div>
              )}
              <span className="handwriting">{m.title}</span>
              <span className="memory-date">
                {m.memory_date
                  ? new Date(m.memory_date + "T12:00:00").toLocaleDateString("en", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })
                  : "A little moment"}
              </span>
            </Button>
          ))}
        </div>
      )}
      <Dialog.Root
        open={active !== null}
        onOpenChange={(open) => {
          if (!open) setActive(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="lightbox-overlay" />
          <Dialog.Content className="memory-lightbox">
            <Dialog.Title className="handwriting">{memory?.title}</Dialog.Title>
            <Dialog.Description>{memory?.description}</Dialog.Description>
            {memory?.image_url && <img src={memory.image_url} alt={memory.title} />}
            <div className="lightbox-caption">
              {memory?.location && (
                <span>
                  <MapPin size={14} />
                  {memory.location}
                </span>
              )}
              <div>
                <Button
                  variant="tool"
                  size="icon"
                  aria-label="Previous memory"
                  onClick={() =>
                    setActive((i) =>
                      i === null ? 0 : (i - 1 + data.memories.length) % data.memories.length,
                    )
                  }
                >
                  <ArrowLeft />
                </Button>
                <Button
                  variant="tool"
                  size="icon"
                  aria-label="Next memory"
                  onClick={() =>
                    setActive((i) => (i === null ? 0 : (i + 1) % data.memories.length))
                  }
                >
                  <ArrowRight />
                </Button>
              </div>
            </div>
            <Dialog.Close asChild>
              <Button
                variant="tool"
                size="icon"
                className="lightbox-close"
                aria-label="Close memory"
              >
                <X />
              </Button>
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </ChapterLayout>
  );
}

export function GardenPage() {
  const { data } = useSuspenseQuery(scrapbookQuery);
  const [selected, setSelected] = useState<string | null>(null);
  const [opened, setOpened] = useState<string[]>([]);
  const flower = data.flowers.find((f) => f.id === selected);
  return (
    <ChapterLayout index={4}>
      <div className="garden-intro handwriting">
        A little sunshine. A little hope. Something lovely to grow.
      </div>
      <div className="flower-garden">
        {data.flowers.map((f) => (
          <Button
            variant="tool"
            className={`flower-button ${opened.includes(f.id) ? "flower-bloomed" : ""}`}
            key={f.id}
            onClick={() => {
              setSelected(f.id);
              setOpened((o) => (o.includes(f.id) ? o : [...o, f.id]));
            }}
            aria-label={`Pick ${f.flower_name}`}
          >
            <GardenFlower type={f.flower_type} />
            <span>{f.flower_name}</span>
          </Button>
        ))}
      </div>
      <div className="garden-ground" />
      <div className="garden-wish" aria-live="polite">
        {flower ? (
          <PaperNote>
            <span className="eyebrow">{flower.flower_name}</span>
            <p className="handwriting">{flower.message}</p>
            <Heart size={17} />
          </PaperNote>
        ) : (
          <p className="handwriting">Every flower holds a little wish for you.</p>
        )}
      </div>
      <p className="collection-progress">
        {opened.length} / {data.flowers.length} little wishes in bloom
      </p>
    </ChapterLayout>
  );
}

const moodIcons = [Moon, Coffee, Sun, Smile, Heart];
export function ComfortPage() {
  const { data } = useSuspenseQuery(scrapbookQuery);
  const [selected, setSelected] = useState<string | null>(null);
  const [hug, setHug] = useState(false);
  const note = data.comfort_notes.find((n) => n.id === selected);
  const name = data.site_settings[0]?.recipient_name ?? "Rae";
  return (
    <ChapterLayout index={5}>
      <h2 className="mood-question">What kind of day are you having, {name}?</h2>
      <div className="mood-options">
        {data.comfort_notes.map((n, i) => {
          const Icon = moodIcons[i % moodIcons.length] ?? Heart;
          return (
            <Button
              key={n.id}
              variant="tool"
              className={`mood-choice ${selected === n.id ? "selected" : ""}`}
              onClick={() => {
                setSelected(n.id);
                setHug(false);
              }}
            >
              <Icon size={28} strokeWidth={1} />
              <span>{n.mood_category}</span>
            </Button>
          );
        })}
      </div>
      <div className="comfort-result" aria-live="polite">
        {note ? (
          <PaperNote key={note.id}>
            <span className="eyebrow">A LITTLE NOTE FOR RIGHT NOW</span>
            <p className="handwriting">{note.message}</p>
            <Button variant="ink" onClick={() => setHug(true)}>
              <Heart />
              {hug ? "A little warmth, just for you" : "A little virtual hug"}
            </Button>
            {hug && (
              <div className="virtual-hug">
                <Heart size={36} strokeWidth={1} />
                <span className="handwriting">You don’t have to do today alone.</span>
              </div>
            )}
          </PaperNote>
        ) : (
          <div className="comfort-empty">
            <Envelope small />
            <p className="handwriting">A little note is waiting for you.</p>
          </div>
        )}
      </div>
    </ChapterLayout>
  );
}

export function BucketPage() {
  const { data } = useSuspenseQuery(scrapbookQuery);
  const [marked, setMarked] = useState<string[]>([]);
  const [category, setCategory] = useState("All possibilities");
  return (
    <ChapterLayout index={6}>
      <div className="bucket-heading">
        <span className="handwriting">No promises. No plans we have to keep.</span>
        <select
          aria-label="Wishlist category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {["All possibilities", ...new Set(data.bucket_list.map((b) => b.category))].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="bucket-list">
        {data.bucket_list
          .filter((b) => category === "All possibilities" || b.category === category)
          .map((b, i) => {
            const done = b.is_completed || marked.includes(b.id);
            const Icon = [Coffee, Sun, BookIcon, Camera, Heart, Leaf][i % 6] ?? Leaf;
            return (
              <div key={b.id} className={`bucket-item ${done ? "bucket-done" : ""}`}>
                <Button
                  variant="tool"
                  className="bucket-check"
                  aria-label={`${done ? "Unmark" : "Mark"} ${b.title}`}
                  aria-pressed={done}
                  onClick={() =>
                    setMarked((m) =>
                      m.includes(b.id) ? m.filter((id) => id !== b.id) : [...m, b.id],
                    )
                  }
                  disabled={b.is_completed}
                >
                  {done && <Check size={17} />}
                </Button>
                <Icon className="bucket-illustration" size={28} strokeWidth={1} />
                <div>
                  <h2 className="handwriting">{b.title}</h2>
                  <span className="eyebrow">{b.category}</span>
                  {b.description && <p>{b.description}</p>}
                </div>
              </div>
            );
          })}
      </div>
      <p className="bucket-postscript handwriting">
        Just a few little possibilities, if they ever feel right. ♡
      </p>
    </ChapterLayout>
  );
}
function BookIcon({
  size = 24,
  strokeWidth = 1,
  className = "",
}: {
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      className={className}
      aria-hidden="true"
    >
      <path d="M12 5C8 2 4 3 2 4v15c4-2 7-1 10 1m0-15c4-3 8-2 10-1v15c-4-2-7-1-10 1V5Z" />
    </svg>
  );
}

export function SurprisesPage() {
  const { data } = useSuspenseQuery(scrapbookQuery);
  const [selected, setSelected] = useState<string | null>(null);
  const [egg, setEgg] = useState(false);
  const note = data.surprises.find((n) => n.id === selected);
  return (
    <ChapterLayout index={7}>
      <div className="surprise-grid">
        {data.surprises.map((s, i) => (
          <Button
            variant="tool"
            key={s.id}
            className={`secret-envelope ${selected === s.id ? "secret-open" : ""}`}
            onClick={() => setSelected(s.id)}
          >
            <span className="secret-flap" />
            <Heart size={20} strokeWidth={1} />
            <span className="handwriting">{s.envelope_title}</span>
            <span className="eyebrow">LITTLE NOTE {String(i + 1).padStart(2, "0")}</span>
          </Button>
        ))}
      </div>
      <div className="surprise-result" aria-live="polite">
        {note && (
          <PaperNote key={note.id}>
            <span className="eyebrow">{note.envelope_title}</span>
            <p className="handwriting">{note.message}</p>
          </PaperNote>
        )}
      </div>
      <Button
        variant="ink"
        className="easter-egg"
        onClick={() => setEgg(!egg)}
        aria-label="A tiny hidden surprise"
        title="There’s one more little thing…"
      >
        <Sparkles size={15} />
      </Button>
      {egg && (
        <p className="handwriting egg-message">
          You found the tiniest secret: this whole little world was made to make you smile.
        </p>
      )}
    </ChapterLayout>
  );
}

export function FinalPage() {
  const { data } = useSuspenseQuery(scrapbookQuery);
  const name = data.site_settings[0]?.recipient_name ?? "Rae";
  const [open, setOpen] = useState(false);
  const letter = data.love_letters.find((l) => l.display_order === 1);
  return (
    <ChapterLayout index={8}>
      {!open ? (
        <div className="final-envelope">
          <p className="handwriting">One last little note, {name}.</p>
          <Envelope name={name} />
          <Button variant="paper" onClick={() => setOpen(true)}>
            Open the final letter
            <Heart size={15} />
          </Button>
          <Botanical className="final-botanical" />
        </div>
      ) : (
        <PaperNote className="letter-paper final-letter">
          <span className="eyebrow">WITH WARMTH, ALWAYS</span>
          <div className="letter-text">
            {letter?.content ?? "Thank you for being part of this little chapter."}
          </div>
          <p className="final-signoff handwriting">Made with care, especially for {name}. ♡</p>
          <Button variant="paper" asChild>
            <Link to="/">
              Read from the beginning
              <ArrowRight />
            </Link>
          </Button>
        </PaperNote>
      )}
    </ChapterLayout>
  );
}
