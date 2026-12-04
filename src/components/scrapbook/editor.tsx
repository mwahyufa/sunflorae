import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Plus, Save, Trash2, LogOut, Eye, ArrowRight } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { contentTables, validatePhoto, type ContentTable } from "@/lib/scrapbook";
import { Button } from "@/components/ui/button";

type EditorRow = {
  id: string;
  is_published: boolean;
  display_order: number;
  [key: string]: unknown;
};
type Field = { key: string; label: string; type?: "long" | "date" | "boolean" };
const configs: Record<ContentTable, { label: string; fields: Field[] }> = {
  site_settings: {
    label: "The little world",
    fields: [
      { key: "site_title", label: "Website title" },
      { key: "recipient_name", label: "Recipient name" },
      { key: "tagline", label: "Tagline" },
    ],
  },
  love_letters: {
    label: "Letters",
    fields: [
      { key: "title", label: "Letter title" },
      { key: "content", label: "Your words", type: "long" },
    ],
  },
  love_reasons: {
    label: "Little things",
    fields: [
      { key: "message", label: "A little reason", type: "long" },
      { key: "category", label: "Category" },
    ],
  },
  memories: {
    label: "Memories",
    fields: [
      { key: "title", label: "Memory title" },
      { key: "memory_date", label: "Date", type: "date" },
      { key: "description", label: "The little story", type: "long" },
      { key: "location", label: "Place (optional)" },
      { key: "category", label: "Category (optional)" },
    ],
  },
  flowers: {
    label: "Flower wishes",
    fields: [
      { key: "flower_name", label: "Wish name" },
      { key: "flower_type", label: "Flower type" },
      { key: "message", label: "The wish", type: "long" },
    ],
  },
  comfort_notes: {
    label: "Comfort notes",
    fields: [
      { key: "mood_category", label: "Kind of day" },
      { key: "message", label: "A comforting note", type: "long" },
    ],
  },
  bucket_list: {
    label: "Maybe someday",
    fields: [
      { key: "title", label: "Little possibility" },
      { key: "category", label: "Category" },
      { key: "description", label: "A few words (optional)", type: "long" },
      { key: "is_completed", label: "Completed together", type: "boolean" },
    ],
  },
  surprises: {
    label: "Secret envelopes",
    fields: [
      { key: "envelope_title", label: "Envelope label" },
      { key: "message", label: "The surprise inside", type: "long" },
    ],
  },
};
function GoogleMark() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function EditorPage() {
  const queryClient = useQueryClient();
  const [auth, setAuth] = useState<"loading" | "signed-out" | "denied" | "admin">("loading");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signUp, setSignUp] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState(false);
  const [table, setTable] = useState<ContentTable>("site_settings");
  const [rows, setRows] = useState<EditorRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  function report(message: string, isError = false) {
    setStatus(message);
    setError(isError);
  }
  useEffect(() => {
    let alive = true;
    async function check() {
      const { data } = await supabase.auth.getSession();
      if (!alive) return;
      if (!data.session) {
        setAuth("signed-out");
        return;
      }
      const roles = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.session.user.id)
        .eq("role", "admin");
      if (alive) setAuth(roles.data?.length ? "admin" : "denied");
    }
    void check();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      setTimeout(() => void check(), 0);
    });
    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, []);
  async function load(selected: ContentTable) {
    setLoading(true);
    setRows([]);
    const result = await supabase.from(selected).select("*").order("display_order");
    if (result.error) report("These pages couldn’t be loaded. Please try again.", true);
    else setRows((result.data ?? []).map((row) => ({ ...row })));
    setLoading(false);
  }
  useEffect(() => {
    if (auth === "admin") void load(table);
  }, [auth, table]);
  async function authenticate(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    report("");
    try {
      const result = signUp
        ? await supabase.auth.signUp({
            email,
            password,
            options: { emailRedirectTo: `${window.location.origin}/admin` },
          })
        : await supabase.auth.signInWithPassword({ email, password });
      if (result.error) report(result.error.message, true);
      else if (signUp && !result.data.session)
        report("Check your email to confirm your account, then return here to sign in.");
    } catch {
      report("Sign-in couldn’t finish. Please try again.", true);
    }
    setBusy(false);
  }
  async function social(provider: "google" | "lovable") {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: `${window.location.origin}/admin`,
    });
    if (result.error) report("Sign-in couldn’t finish. Please try again.", true);
    setBusy(false);
  }
  async function resetPassword() {
    if (!email) {
      report("Enter your email address first.", true);
      return;
    }
    setBusy(true);
    const result = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    report(
      result.error
        ? result.error.message
        : "If that account exists, a password-reset link is on its way.",
      Boolean(result.error),
    );
    setBusy(false);
  }
  function update(id: string, key: string, value: unknown) {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
  }
  async function save(row: EditorRow) {
    setBusy(true);
    const base = { is_published: row.is_published, display_order: row.display_order };
    const text = (key: string) => String(row[key] ?? "");
    const changes = (() => {
      switch (table) {
        case "site_settings":
          return supabase
            .from("site_settings")
            .update({
              ...base,
              site_title: text("site_title"),
              recipient_name: text("recipient_name"),
              tagline: text("tagline"),
            });
        case "love_letters":
          return supabase
            .from("love_letters")
            .update({ ...base, title: text("title"), content: text("content") });
        case "love_reasons":
          return supabase
            .from("love_reasons")
            .update({ ...base, message: text("message"), category: text("category") });
        case "memories":
          return supabase
            .from("memories")
            .update({
              ...base,
              title: text("title"),
              description: text("description"),
              memory_date: text("memory_date") || null,
              location: text("location") || null,
              category: text("category") || null,
              image_url: text("image_url") || null,
            });
        case "flowers":
          return supabase
            .from("flowers")
            .update({
              ...base,
              flower_name: text("flower_name"),
              flower_type: text("flower_type"),
              message: text("message"),
            });
        case "comfort_notes":
          return supabase
            .from("comfort_notes")
            .update({ ...base, mood_category: text("mood_category"), message: text("message") });
        case "bucket_list":
          return supabase
            .from("bucket_list")
            .update({
              ...base,
              title: text("title"),
              category: text("category"),
              description: text("description"),
              is_completed: Boolean(row["is_completed"]),
            });
        case "surprises":
          return supabase
            .from("surprises")
            .update({ ...base, envelope_title: text("envelope_title"), message: text("message") });
      }
    })();
    const result = await changes.eq("id", row.id);
    if (result.error) report("This page couldn’t be saved. Please try again.", true);
    else {
      report("Your little changes have been saved.");
      await queryClient.invalidateQueries({ queryKey: ["scrapbook"] });
    }
    setBusy(false);
  }
  async function add() {
    setBusy(true);
    const result = await supabase
      .from(table)
      .insert({
        display_order: rows.length ? Math.max(...rows.map((r) => r.display_order)) + 1 : 0,
        is_published: false,
      })
      .select("*")
      .single();
    if (result.error) report("A new page couldn’t be added. Please try again.", true);
    else {
      setRows((r) => [...r, { ...result.data }]);
      setPage(Math.floor(rows.length / 10));
      setSearch("");
      report("A draft is ready for your words.");
    }
    setBusy(false);
  }
  async function remove(row: EditorRow) {
    if (!window.confirm("Remove this little page? This cannot be undone.")) return;
    setBusy(true);
    const result = await supabase.from(table).delete().eq("id", row.id);
    if (result.error) report("This page couldn’t be removed.", true);
    else {
      if (
        table === "memories" &&
        typeof row["image_url"] === "string" &&
        !row["image_url"].startsWith("https://")
      )
        await supabase.storage.from("scrapbook-photos").remove([row["image_url"]]);
      setRows((rs) => rs.filter((r) => r.id !== row.id));
      report("The page has been removed.");
      await queryClient.invalidateQueries({ queryKey: ["scrapbook"] });
    }
    setBusy(false);
  }
  async function upload(row: EditorRow, file: File) {
    const issue = validatePhoto(file);
    if (issue) {
      report(issue, true);
      return;
    }
    setBusy(true);
    const path = `${row.id}/${crypto.randomUUID()}.${file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp"}`;
    const result = await supabase.storage
      .from("scrapbook-photos")
      .upload(path, file, { contentType: file.type, upsert: false });
    if (result.error) report("The photo couldn’t be uploaded. Please try again.", true);
    else {
      const saved = await supabase.from("memories").update({ image_url: path }).eq("id", row.id);
      if (saved.error) {
        await supabase.storage.from("scrapbook-photos").remove([path]);
        report("The photo couldn’t be attached. Please try again.", true);
      } else {
        const old = row["image_url"];
        if (typeof old === "string" && !old.startsWith("https://"))
          await supabase.storage.from("scrapbook-photos").remove([old]);
        update(row.id, "image_url", path);
        report("The photo is attached. Save the page when your words are ready.");
        await queryClient.invalidateQueries({ queryKey: ["scrapbook"] });
      }
    }
    setBusy(false);
  }
  async function viewPhoto(row: EditorRow) {
    const path = row["image_url"];
    if (typeof path !== "string") return;
    const signed = await supabase.storage.from("scrapbook-photos").createSignedUrl(path, 300);
    if (signed.data) window.open(signed.data.signedUrl, "_blank", "noopener,noreferrer");
    else report("This photo couldn’t be opened.", true);
  }
  const filtered = rows.filter((r) =>
    configs[table].fields.some((f) =>
      String(r[f.key] ?? "")
        .toLowerCase()
        .includes(search.toLowerCase()),
    ),
  );
  const visible = filtered.slice(page * 10, page * 10 + 10);
  if (auth === "loading")
    return (
      <main className="admin-page">
        <p className="editor-loading">Opening your private little desk…</p>
      </main>
    );
  if (auth !== "admin")
    return (
      <main className="admin-page">
        <div className="admin-auth">
          <span className="eyebrow">THE PRIVATE LITTLE DESK</span>
          <h1>
            {auth === "denied"
              ? "This desk is private."
              : signUp
                ? "Create your editor account"
                : "Welcome back."}
          </h1>
          {auth === "denied" ? (
            <>
              <p>Your account doesn’t have permission to edit this scrapbook.</p>
              <Button variant="paper" onClick={() => void supabase.auth.signOut()}>
                <LogOut />
                Sign out
              </Button>
            </>
          ) : (
            <>
              <p>A quiet place to make every little page personal.</p>
              <form onSubmit={(e) => void authenticate(e)}>
                <label>
                  Email address
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>
                <label>
                  Password
                  <input
                    required
                    minLength={8}
                    type="password"
                    autoComplete={signUp ? "new-password" : "current-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </label>
                <Button variant="paper" type="submit" disabled={busy}>
                  {busy ? "One little moment…" : signUp ? "Create account" : "Sign in"}
                  <ArrowRight />
                </Button>
              </form>
              <div className="admin-social">
                <Button variant="outline" disabled={busy} onClick={() => void social("google")}>
                  <GoogleMark />
                  Continue with Google
                </Button>
                <Button variant="outline" disabled={busy} onClick={() => void social("lovable")}>
                  <LovableMark />
                  Continue with Lovable
                </Button>
              </div>
              <Button
                variant="ink"
                onClick={() => {
                  setSignUp(!signUp);
                  report("");
                }}
              >
                {signUp ? "Already have an account? Sign in" : "Create your editor account"}
              </Button>
              <Button variant="ink" disabled={busy} onClick={() => void resetPassword()}>
                Forgot your password?
              </Button>
            </>
          )}
          <p role="status" className={`editor-status ${error ? "error" : ""}`}>
            {status}
          </p>
          <Button variant="ink" asChild>
            <Link to="/">Back to Rae’s little world</Link>
          </Button>
        </div>
      </main>
    );
  return (
    <main className="admin-page">
      <div className="admin-top">
        <div>
          <span className="eyebrow">THE PRIVATE LITTLE DESK</span>
          <h1>Make it personal.</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="ink" asChild>
            <Link to="/welcome">
              <Eye />
              Preview
            </Link>
          </Button>
          <Button variant="ink" onClick={() => void supabase.auth.signOut()}>
            <LogOut />
            Sign out
          </Button>
        </div>
      </div>
      <nav className="admin-tabs" aria-label="Edit a collection">
        {contentTables.map((t) => (
          <Button
            variant="tool"
            key={t}
            className={table === t ? "active" : ""}
            onClick={() => {
              setLoading(true);
              setRows([]);
              setTable(t);
              setSearch("");
              setPage(0);
              report("");
            }}
          >
            {configs[t].label}
          </Button>
        ))}
      </nav>
      <div className="admin-top">
        <label>
          Find a little page
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            placeholder="Search your words…"
          />
        </label>
        {table !== "site_settings" && (
          <Button variant="paper" onClick={() => void add()} disabled={busy || loading}>
            <Plus />
            Add a little page
          </Button>
        )}
      </div>
      <p className="editor-muted">
        {table === "love_reasons"
          ? "The initial notes are gentle samples. Replace them with things you genuinely appreciate about Rae."
          : table === "memories"
            ? "Add only real memories. Photos stay private until the memory is published. JPG, PNG, or WebP, up to 5 MB."
            : table === "flowers"
              ? "Flower types: daisy, tulip, lavender, rose, or cosmos."
              : table === "love_letters"
                ? "Page order 0 is the main letter; page order 1 is the final letter."
                : ""}
      </p>
      <p role="status" className={`editor-status ${error ? "error" : ""}`}>
        {status}
      </p>
      {loading ? (
        <p className="editor-loading">Finding your little pages…</p>
      ) : (
        <div className="editor-rows">
          {visible.map((row) => (
            <section className="editor-row" key={row.id}>
              <div className="editor-row-head">
                <h2>
                  {String(
                    row["title"] ??
                      row["envelope_title"] ??
                      row["flower_name"] ??
                      row["mood_category"] ??
                      `${configs[table].label} · ${row.display_order}`,
                  )}
                </h2>
                <div>
                  <label className="editor-checkbox">
                    <input
                      type="checkbox"
                      checked={row.is_published}
                      onChange={(e) => update(row.id, "is_published", e.target.checked)}
                    />
                    Published
                  </label>
                  <Button
                    variant="tool"
                    size="icon"
                    title="Save this page"
                    aria-label={`Save page ${row.display_order}`}
                    disabled={busy}
                    onClick={() => void save(row)}
                  >
                    <Save />
                  </Button>
                  {table !== "site_settings" && (
                    <Button
                      variant="tool"
                      size="icon"
                      title="Delete this page"
                      aria-label={`Delete page ${row.display_order}`}
                      disabled={busy}
                      onClick={() => void remove(row)}
                    >
                      <Trash2 />
                    </Button>
                  )}
                </div>
              </div>
              <div className="editor-fields">
                {configs[table].fields.map((f) => (
                  <label
                    key={f.key}
                    className={
                      f.type === "long" ? "wide" : f.type === "boolean" ? "editor-checkbox" : ""
                    }
                  >
                    {f.label}
                    {f.type === "long" ? (
                      <textarea
                        aria-label={f.label}
                        value={String(row[f.key] ?? "")}
                        onChange={(e) => update(row.id, f.key, e.target.value)}
                      />
                    ) : f.type === "boolean" ? (
                      <input
                        type="checkbox"
                        checked={Boolean(row[f.key])}
                        onChange={(e) => update(row.id, f.key, e.target.checked)}
                      />
                    ) : (
                      <input
                        aria-label={f.label}
                        type={f.type === "date" ? "date" : "text"}
                        value={String(row[f.key] ?? "")}
                        onChange={(e) =>
                          update(row.id, f.key, e.target.value || (f.type === "date" ? null : ""))
                        }
                      />
                    )}
                  </label>
                ))}
                <label>
                  Page order
                  <input
                    type="number"
                    min={0}
                    value={row.display_order}
                    onChange={(e) => update(row.id, "display_order", Number(e.target.value))}
                  />
                </label>
                {table === "memories" && (
                  <div>
                    <label>
                      Memory photo
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={busy}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void upload(row, file);
                        }}
                      />
                    </label>
                    {Boolean(row["image_url"]) && (
                      <Button variant="ink" onClick={() => void viewPhoto(row)}>
                        <Eye />
                        View attached photo
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </section>
          ))}
          {filtered.length === 0 && <p className="editor-muted">No little pages here yet.</p>}
        </div>
      )}
      <div className="page-turns">
        <Button variant="ink" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
          Previous
        </Button>
        <span>
          {filtered.length} pages · {page + 1} / {Math.max(1, Math.ceil(filtered.length / 10))}
        </span>
        <Button
          variant="ink"
          disabled={(page + 1) * 10 >= filtered.length}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </Button>
      </div>
    </main>
  );
}

export function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <main className="admin-page">
      <div className="admin-auth">
        <span className="eyebrow">YOUR PRIVATE LITTLE DESK</span>
        <h1>A fresh password.</h1>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            const result = await supabase.auth.updateUser({ password });
            setStatus(result.error ? result.error.message : "Your password has been updated.");
            setDone(!result.error);
            setBusy(false);
          }}
        >
          <label>
            New password
            <input
              required
              type="password"
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <Button variant="paper" disabled={busy || done}>
            {busy ? "Saving…" : "Set new password"}
          </Button>
        </form>
        <p className="editor-status" role="status">
          {status}
        </p>
        <Button variant="ink" asChild>
          <Link to="/admin">
            Back to your desk
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </main>
  );
}
