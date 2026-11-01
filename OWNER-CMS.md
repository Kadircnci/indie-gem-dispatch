# Owner editorial desk

Entry point: https://indiegemdispatch.com/admin . The already verified owner account is bound by immutable Auth user ID and confirmed email in a singleton `igd_owner` record. No additional administrator was created. Sign-in is passwordless, has no public sign-up flow, sends email only to the owner, and is rate limited. Every private CMS request verifies the user with Supabase Auth, checks the active session and owner identity, and requires a verified TOTP factor plus `aal2`. This also protects the previous inbox endpoints. TOTP setup must be completed by the owner in their own authenticator app; its secret must not be shared with an assistant.

## Available systems

- Overview: actual publication counts, pending drafts, submissions, aggregate discovery events and live-release verification.
- News, game and guide library: search/type/status filters, stable slugs, structured editing, private previews, validation and explicit save/publish separation.
- Version history: older versions restored into a private draft, optimistic concurrency guards against overwriting another tab, audit records and reversible archive/unpublish workflows.
- Publishing: a protected approved snapshot feeds the static build. A private Vercel deploy hook requests the build. `cms-version.json` verifies that the approved revision actually reached the public site. Failed requests can be retried. There is no false “live” success message based solely on accepting a request.
- Submissions: status/notes, separate private JSON export, and conversion into an unsaved game draft without copying email addresses into public content. The existing 90-day retention job remains active.
- Media: owner-only upload of real JPEG/PNG/WebP files (magic-byte and size checks, 3 MB maximum), mandatory alt text, credit and rights confirmation. Images are deliberately public; drafts and contact details are not.
- SEO health: publication data checks and direct Search Console/analytics/sitemap links. No invented ranking scores or Google traffic figures.
- Settings: header tagline, homepage heading/description, featured games and server-enforced submission closure. Changes have a draft/publish workflow.
- Security: current owner/MFA status, sign out and revoke other sessions.
- Backups: private content/settings/media JSON export and per-document revision recovery. This does not replace Supabase project-level database recovery.

## Sources and build behavior

Supabase CMS is now the production source of truth. `scripts/cms-source.mjs` fetches only the approved public snapshot. Build failure preserves the previous deployment if the snapshot cannot be loaded. `CMS_SOURCE=local npm run build` explicitly uses the original repository JSON for offline development; it is not the production publishing path. The original eight items were imported without changing their public facts or dates.

Both the main sitemap and runtime news sitemap are generated from that same build snapshot. Old generated HTML is removed during the build, so unpublishing does not leave stale routes served from Git. Published game dependencies are guarded in the database, and content mutations/snapshot generation are serialized. Secrets and private submissions never enter the public snapshot.

The deploy hook is stored in Supabase Vault and read only by a service-only RPC through a private-schema function. No GitHub personal token, Vercel account token or service-role key was placed in frontend code or committed. Public images use a separate Storage bucket with no anonymous/authenticated write policies. CMS tables have RLS enabled and no client role grants.

## Validation and limits

Run `npm run build`, `npm run typecheck`, `npm test`. `backend/cms-verification.sql` exercises owner/table permissions, stale edits, release snapshots, unpublish/archive and game dependency guards inside a transaction that is rolled back. Anonymous HTTP access to CMS/owner/submission tables and deployment-secret RPC is denied. All 11 tests and TypeScript checks passed. Browser checks cover the login gate, responsive shell and existing public flows. The owner personally completed TOTP enrollment in Safari. Authenticated checks verified the eight real documents, article editing and private preview. Publishing the existing unchanged settings successfully triggered Vercel; the approved snapshot revision matched the live cms-version.json revision. Session refresh preserves active forms, navigation warns about unsaved content edits, and expired authorization clears private UI data.

Supabase's security advisor reports private RLS tables without policies as informational: intentional deny-by-default tables accessed only by the checked server. It also reports [leaked-password protection disabled](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection); this panel exposes no password sign-in and requires TOTP independently. No paid security feature was enabled.

No payment, advertising system, public comment service, third-party email marketing or extra user roles were installed. These are not needed for the current publication and would create additional cost or moderation obligations. No background AI process invents or publishes news. Operator-confirmed sources and image rights remain required.
