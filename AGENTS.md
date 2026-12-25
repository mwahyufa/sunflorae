<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Scrapbook architecture
- Keep all public scrapbook reads in the shared server function and Query loader; it uses published-only RLS reads so every chapter sees the same safe content.
- Keep editor permissions in user_roles, assigned only after verified owner-email authentication; client guards are presentation, database and storage policies enforce authorization.
- Store uploaded photographs in the private scrapbook bucket; sign only published memory photos on the server so draft photos remain private.
- Use shared botanical, envelope, and journal components with semantic paper tokens; distinct chapters have real routes to preserve navigation and page metadata.
- Keep the shared film library in one table with separate watched and watchlist flags, so a title exists once and moves between lists by flipping flags; editor-only database policies guard every change.
- Render butterfly decorations through the shared browser-safe Butterfly component with semantic CSS tokens so envelope seals and chapter motifs stay consistent.

- Keep gallery reads public for saved items, with owner-only writes and storage policies that expose only attached originals; use bounded cursor pages and direct chunked uploads to avoid loading large media through the app server.
