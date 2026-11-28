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

## Project rules
- Scheduling details must remain in component state with no persistence, logging, URL serialization or submission; clear on confirmation/reset to keep the demo private.
- Quote pricing lives only in src/lib/quote.ts (tested in src/test/quote.test.ts) so pages and copy share one source of truth.
- Shared header/footer live in src/components/site/SiteLayout.tsx, wrapped around <Outlet /> in __root.tsx.
- QuoteSummary renders calculator-derived totals on Quote and Schedule; both views must use the same pricing logic to prevent drift.
- Schedule search params contain only non-personal quote options, normalized through src/lib/schedule.ts; details validation lives there separately to keep personal fields out of navigation.
- TrustSection is shared by Home and Services with a compact mode so demo disclosures remain consistent.
