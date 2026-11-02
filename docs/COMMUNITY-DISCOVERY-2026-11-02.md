# Community discoveries and visible Steam integration — November 2, 2026

## What changed

Homepage now has three populated sections: Try a demo, Coming soon, and Developer updates. These use the selected, editorially approved game library and cached official Steam snapshots. Demos require a returned demo App ID; a coming-soon game with no demo is never described as playable. Upcoming titles display developer release plans, not guaranteed dates. Official announcement links are visibly distinct from our own news. The existing carousel, GlowCard, Scarlet light/dark themes, analytics consent and canonical links remain in place.

Four profiles and four original English source-based articles were added to both repository content and the owner CMS through its existing revision/audit commands. The database transaction first published the four games and then the dependent news; no existing records were replaced. CMS totals after import: 8 games, 6 news, 2 guides. Articles explain their sourcing and do not claim hands-on testing, popularity, sales or review scores.

## Verified sources

- SeeGrid / Stick Wars: The Laneborn — Steam 4854590; developer reply https://x.com/SeeGrid909/status/2117200928378134998 . Demo 4929660; official store confirms online 1v1 and three campaign stages. Planned release March 31, 2027.
- NALYCAN / Netherwake — Steam 3652920; developer reply https://x.com/nalycan/status/2117187686197014907 . Demo 4592210; planned release November 12, 2026. Seasonal demo promotion is distinguished from the full-game date.
- TriadPixel / FOAMGRAVE — Steam 4593930; developer reply https://x.com/FOAMGRAVE_STEAM/status/2117064305388716443 . Coming soon; no demo returned. Early Access descriptions are plans, not an already available release.
- Decaf Bagel Games / Pigeons Must Die! — Steam 5122770; developer reply https://x.com/PigeonsMustDie/status/2117020695406481738 . Demo 5221380; full game Coming soon.

The user supplied screenshots of the replies; X itself returned 403 to the research fetcher. Facts were independently cross-checked against official Steam store pages and appdetails. Reply timestamps were derived from the supplied X post snowflake IDs rather than invented dates. Article publication dates reflect when our reports were written, not when an earlier developer announcement was posted. Source pages and credited developer media are linked in each article. All prose is original; source material is attributed.

## Media

Steam adapter keeps bounded, allowlisted HTTPS screenshots and trailers. Four credited screenshots and one official trailer appear in news and game detail pages when available. Source images/videos remain on official Steam CDN hosts; no Steam video was reuploaded to our storage. All four new trailer manifests returned 200 and CORS '*'. Hero screenshots were visually inspected; the Pigeons story uses gameplay rather than the initial shop-menu image.

Trailers use preload=none, playsinline and no autoplay. Clicking Play official trailer starts native HLS on supporting browsers or dynamically imports pinned hls.js 1.7.4 elsewhere. The player loader is about 1 KB; the larger HLS adapter is deferred until interaction. External Steam playback links remain available on failure. No unverified upload date or invented VideoObject metadata was added.

## Publishing validation

Fixed an existing validation bug: Upcoming games may have future release dates, while verified dates and news publication dates still cannot be future-dated. A Released game cannot use a future release date. The same updated validator is deployed with the existing CMS function; its owner/MFA/session checks and verify_jwt setting were preserved. No schema, access-policy or credential changes were required. Upcoming game release dates are not represented as an already published VideoGame datePublished.

Thirty automated tests cover source validation, dates, media allowlists, lazy playback markup, homepage availability distinctions and existing SEO/analytics/auth behavior. Build and typecheck pass. Security advisor findings remain the pre-existing deny-by-default RLS informational entries and the password-protection setting (this owner uses email-link/MFA); no public table access was added.
