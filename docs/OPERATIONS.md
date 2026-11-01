# Publishing, measurement and growth

## Architecture and publishing
The existing static design is retained. `npm ci && npm run build && npm test` generates 11 indexable pages. `content/games/*.json` and `content/articles/*.json` are the editorial source. Source files are escaped by the renderer. Edit a JSON entry in a branch, open a pull request, inspect the Vercel preview, then merge to main. Never include unpublished submissions or email addresses in public content. Only published, verified entries belong in these files.

Game fields support developer, publisher, genres, platforms, date, status, demo, official links, screenshot links, trailer and sponsorship disclosure. Unknowns stay null. Publish images only with appropriate permission. Add a source URL and verification date. Articles use named authors, dates and reusable section templates; set sponsored=true for a paid placement. Test before merging.

## Search Console setup
1. Sign in at https://search.google.com/search-console with the intended owner account.
2. Add a Domain property for indiegemdispatch.com.
3. Copy the exact google-site-verification TXT record Google supplies. In Hostinger DNS, add it at @ without deleting web or mail records.
4. Verify ownership. Submit https://indiegemdispatch.com/sitemap.xml in Sitemaps.
5. Inspect /games, both game pages and the developer guide; request indexing if appropriate. Indexing is Google's decision and is not guaranteed.
6. Review Performance (clicks, impressions, CTR, queries, pages) and Pages indexing weekly. Do not infer success from sitemap submission alone.

No verification code has been invented. Search Console has no analytics tracking script and cannot be replaced by Vercel Analytics.

## Measurement
Vercel Analytics collects page views and referrers after deployment. Game-detail traffic is visible by path. Speed Insights samples 20% of visits. Query strings are removed before analytics; private form fields are never tracked. Honor visitors' privacy choices and use Vercel's current privacy documentation.

Hobby does not include custom analytics events. Outbound store clicks, submission completion and newsletter conversion are not claimed as measured. A DM composer opening is not a successful submission. Do not send contact details to analytics. Add consent-aware GA4 or a suitable event service only after choosing an account/property and privacy approach. No newsletter currently exists.

## Manual review today
Submissions go to the private X inbox, after the visitor presses Send. Review there, request clarification there, then manually add verified game content to a branch. Never auto-publish a submission. No server database, admin dashboard, server spam controls or retention scheduler has been deployed. The X account must allow incoming message requests. A secure server intake is the next separate milestone: authenticated reviewer access, server validation, rate limiting/Turnstile, least-privilege writes, retention policy and explicit success only after persistence.

## 8-week content roadmap
These are editorial hypotheses, not measured keyword volumes or ranking promises.
- Weeks 1–2: source-check existing game entries; submit sitemap; record baseline indexed pages and impressions. Interview players about discovery needs.
- Weeks 3–4: add 3–5 carefully verified games, each with a distinctive mechanic and useful official links. Prioritize long-tail game-name + platform/demo intent. Publish only when research is complete.
- Weeks 5–6: report one developer interview after consent and fact checking. Add an original browser puzzle discovery guide only after evaluating the games; disclose what was played.
- Weeks 7–8: use actual Search Console queries to improve relevant pages. Write a focused comparison or upcoming-games collection only when it answers a real query with verified dates and meaningful context.

Review monthly: index coverage, non-branded impressions, useful game-page visits, referral quality and actual private submissions. Avoid thin genre landing pages, manufactured news or mass-generated recommendations.

## Monetization gate
The owner confirmed this initial project is personal/non-commercial. Vercel Hobby is limited to that use. Before sponsorships, advertising or commercial operation, move to suitable hosting or an approved paid plan. No paid plan was purchased. https://vercel.com/docs/limits/fair-use-guidelines

Sponsor flags and editorial disclosure exist, but there are no ad slots or invented audience numbers. A media kit should show only actual measurement periods and verified metrics. Editorial independence and corrections remain visible at /editorial-policy.

## Current Search Console status
The URL-prefix property https://indiegemdispatch.com/ has now been verified using the owner's logged-in Google account. On November 1, 2026, Google successfully processed sitemap.xml and discovered 11 pages. Keep the verification meta tag. The earlier domain-property instructions remain an optional broader verification method, not a requirement blocking the current setup.

## Secure-intake follow-up
The earlier “manual review today” and conversion limitations above describe the initial launch. They are now superseded by PRIVATE-INBOX.md: optional secure persistence and an authenticated reviewer inbox are live, and free aggregate counters measure game views, store clicks, DM attempts and saved submissions. Vercel custom events are still not purchased.
