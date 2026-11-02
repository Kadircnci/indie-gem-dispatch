# Steam source desk and search identity — November 2, 2026

## Search identity

- Real 96px and 192px PNG favicons, 180px Apple icon and 192px organization logo derived from the approved pixel gem. Stable icon URLs; existing SVG branding unchanged. Reproduce with `uv run --with pillow python ops/generate-favicons.py`.
- Homepage visible publication description and About copy explain indie news, demos and developer stories. Organization and WebSite linked by @id; brand name is consistent. No invented editor credentials, reviews, backlinks or readership.
- Existing canonical URLs, news metadata, social cards, consent and analytics preserved. Google chooses titles, site names, snippets and AI answers; deployment cannot guarantee immediate recrawling or correct an AI answer directly. Search Console URL inspection/reindexing is a separate owner-console action.

## Steam integration

Admin > Steam sources supports a numeric App ID or official HTTPS app URL. It retrieves English store facts, official steam_community_announcements and public review summaries. App identity is the numeric ID, not the changeable Steam title. The new documented IUserReviewsService/GetAppReviews is used instead of deprecated /appreviews. Store appdetails is a less stable adapter and fails independently from news/reviews.

The Vercel POST /api/steam endpoint checks the existing CMS owner session and two-factor verification server-side before every lookup, including cache hits. It never authorizes based on client claims. No service-role credential, Steam login, publisher key, paid API or database migration is required. Fixed upstream hosts, strict numeric IDs, no redirects, timeouts, response size limits, escaped display text, allowlisted source URLs, 15-minute warm-instance cache bounded at 100 apps. Responses are private/no-store/noindex. Missing data is unknown, never a manufactured zero or rating.

- Existing selected Steam games have daily source snapshots in content/steam-snapshot.json, copied to public/assets/steam-sources.json. These contain only public game facts and source links, no user review text/Steam IDs or private data.
- GitHub Actions steam-sync.yml runs daily at 05:25 UTC (08:25 Istanbul), or manually. It loads published CMS game URLs, fetches only selected apps, retains previous per-app data on failure, and commits the snapshot. A successful connected Git deployment serves refreshed snapshots. Actual schedule timing is controlled by GitHub; all individual checked dates remain visible.
- The owner can refresh any game manually. A title difference is flagged. Prepare game update retains existing slug, original overview, disclosure and existing editorial fields; prepared edits are unsaved. Release text is displayed as supplied; quarters are never converted into fabricated exact dates. Verify the editor's existing exact date before saving.
- Story preparation carries only source title/URL/date/game/disclosure into an unsaved draft. Body and description must be written by the editor. It never publishes Steam text, adds a fake hands-on review, invents screenshots rights or rewrites historic news. Existing exact source links are marked as already in the library.
- Player charts, price tracking, personal Steam login and full-catalog import are deliberately outside this first integration; no reliable player data was returned for the sample app. The operational focus is news candidates and game facts.

Commands: `npm run sync:steam`, `npm run build`, `npm test`, `npm run typecheck`.

Live source verification returned Faraway Galaxy (4018980), Fofumia (3459570), Pizzapocalypse 2 (4021890), official demo announcements and review summaries when available. The Pizzapocalypse name difference is flagged for editorial review; stable public slugs remain unchanged.

Public game profiles now include a static Latest from Steam facts panel with checked dates and original-source links. Community scores are labelled separately and shown only with 10+ reviews, without aggregateRating schema. No visitor-time Steam requests, new copied-content pages or automatic changes to editorial descriptions. Steam CDN announcement redirects are normalized to the official store host using only the known announcement path.

Verification: 26 automated tests, typecheck and production build passed. Anonymous production API POST returned 401. Live owner/MFA lookup returned the differing API title, release window and review data. The scheduled-source workflow was manually dispatched successfully, committed a fresh snapshot and produced a Ready Vercel production deployment. Search Console confirmed the homepage is indexed, smartphone Googlebot last crawled it on November 1 at 19:32:47, and both declared/selected canonical are the inspected HTTPS root. Reindex request returned “Dizine eklenmesi istendi” and priority crawl queue confirmation.

A differing Steam API title is a source discrepancy, not proof of a new rename. The Pizzapocalypse editorial record cites a developer rename to A Slice of Hope, while appdetails still returns Pizzapocalypse 2. Public and admin labels explicitly identify the API source and require reviewing the announcement rather than automatically overwriting the title.
