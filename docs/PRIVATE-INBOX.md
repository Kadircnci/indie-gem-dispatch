# Private intake and reviewer inbox

Live form: https://indiegemdispatch.com/submit
Reviewer inbox: https://indiegemdispatch.com/admin

## Visitor flow
The form offers two explicit choices: save privately for editorial review, or prepare an X private message. Saving requires game, public HTTPS link, pitch, studio, email, genre, release status and privacy consent. Trailer and press-kit links are optional. The server validates these fields and returns success only after a database write. A reference ID confirms the saved record. Neither option publishes a game.

The homepage retains the original X flow and links to the dedicated submission page in navigation.

## Reviewer flow
The owner signs in with a Supabase email link. The server checks the session with Auth and verifies that the confirmed email belongs to the private reviewer allowlist. The currently authorized email is the owner's existing Google/GitHub email. Adding a reviewer requires an explicit allowlist change; signing up alone never grants review access.

The inbox displays the latest 100 records, supports new/reviewed/shortlisted/declined/archived status and private notes, and exports up to 1,000 records as JSON. Exports contain private contact data: keep them private and remove them when no longer needed. An archive action does not publish or erase the record. The panel has no analytics scripts and is excluded from sitemap with noindex,nofollow.

Session data is held in the current tab's session storage, not permanent browser storage. Sign out on shared devices. Default Supabase email delivery is used; it has service limits and is suitable for this single-owner workflow. Configure your own mail provider if more reviewers or delivery volume are needed.

## Data and security
Dedicated Free Supabase project: imhypkmujeozkqzredsa, Frankfurt. No other project's data or settings were modified.
- Public tables have RLS enabled and all anonymous/authenticated table privileges revoked. No public read or write policy is present intentionally. Supabase's informational RLS-without-policy notices describe this deny-by-default design.
- Only the Edge Function uses backend credentials from its managed environment. The shipped browser key is publishable, not a service secret.
- Public intake uses a signed, expiring, IP-bound computational challenge, single-use replay protection, a honeypot and transactional per-IP/global quotas. This is basic abuse protection, not proof against determined bots.
- Maximum 3 accepted submissions per IP/hour and 200 globally/day. Raw IPs are never written to our tables; temporary daily keyed hashes are used for quotas. Provider network logs are separate.
- Daily cleanup removes submissions over 90 days old, expired challenge/quota rows and aggregate counters over 90 days old. PostgreSQL cron job igd-retention-cleanup runs at 03:17 UTC daily. Admin requests also invoke cleanup.
- Reviewer actions do not auto-publish anything. Approved editorial content is still added to content files and deployed through GitHub.

## Conversion measurement
The inbox shows 30-day aggregate game views, official store clicks, X composer opening attempts and database-confirmed saved submissions. These are counts of requests, not unique people or successful game purchases. No form text, emails or raw IPs are included. Optional client events respect Do Not Track/Global Privacy Control. Quotas reduce but do not eliminate bot inflation. Vercel Analytics remains the page-traffic dashboard.

## Operations
Frontend: npm ci; npm run build; npm test. Git pushes to main deploy Vercel; branches produce previews. Production CORS is restricted to the two owned custom domain origins, so a preview is not a production intake test endpoint.

Backend source: backend/handler.ts. Deploy it as Supabase Edge Function intake with verify_jwt=false, because it serves public intake and validates reviewer tokens inside the handler. Do not add public SQL grants to fix a client error. The two migration files match the applied remote migration versions; do not reapply the bootstrap SQL manually.

No secret environment variable is needed in Vercel. Supabase provides the function's server credentials in its managed runtime. Never put them in frontend code, repo files or browser storage.

## Verified
Live tests confirmed private persistence, server consent checks, rejection of unauthenticated/forged admin access, public Data API denial, replay rejection and the hourly quota. Browser testing confirmed form save, owner sign-in, private review status/note persistence and a recorded official-store click. Retention was tested transactionally against an old disposable record. Test submissions and their counter increments were removed afterward.

Free-tier limits still apply. If the backend is paused or unavailable, the form reports failure without claiming a saved submission; the X option remains available. No paid service was purchased. Newsletter conversion is absent because no newsletter service exists.
