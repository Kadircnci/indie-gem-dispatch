# Social link cards — November 2, 2026

## Architecture and observed problem

The production site uses a static Node/esbuild HTML generator with React islands, not runtime Next.js metadata. `scripts/build.mjs` writes metadata directly into every public HTML head. Private admin remains noindex and does not load analytics.

The previous root page already returned core OG fields and summary_large_image without JavaScript. The old social.png was a valid publicly accessible 2400×1260 PNG (406,359 bytes). A Twitterbot-labelled request returned 200, so no blanket crawler block was reproduced. The user's existing X draft displayed older site title/description text than the current HTML, consistent with a previously cached card. That observation alone does not prove a unique root cause.

## Durable changes

- Centralized `scripts/social-metadata.mjs` renders OG and explicit Twitter title/description/image fields, including summary_large_image, absolute canonical URL, image alt text, secure image URL, site name and locale.
- Homepage/default cards use a real 1200×630 JPEG derived from the existing approved pixel-gem brand image. It is 36,147 bytes and uses a content-fingerprinted filename: /assets/social/indie-gem-dispatch-28b4f936ea5a.jpg.
- Default-image metadata includes MIME type and dimensions. Real article images remain article-specific, with absolute HTTPS URLs. The visible site layout and SEO canonicals/schema remain intact.
- New social assets have a long immutable cache header; changing the image generates a new filename instead of silently changing cached bytes under an old address. Existing assets remain available.
- `ops/generate-social-image.py` and content/social-image.json provide the repeatable regeneration path. Run `uv run --with pillow python ops/generate-social-image.py` when changing the brand source, then build and deploy.
- Redirects consolidate www and the public Vercel alias onto the non-www HTTPS canonical domain. No bot-specific hidden content was introduced.

## Verification

- Build, TypeScript and 20 tests passed after the social/GA4 work. Social tests verify all public pages have one complete, escaped metadata set in their initial HTML head, canonical URL agreement and a real 1200×630 JPEG under 1MB.
- `node scripts/check-social-live.mjs`: Twitterbot, Discordbot, LinkedInBot, WhatsApp and facebookexternalhit user-agent requests each received 200 HTML and 200 image responses. Each returned the same 36,147-byte JPEG and initial HTML metadata. www/Vercel aliases returned 308 to the canonical root. Robots allows crawling.
- Production deployment containing social changes reached Ready; subsequent consent-based GA4 deployment retained the same social metadata.
- Spoofing a user-agent tests our server responses; it is not proof of the rendering of a particular platform's cached card. X's own Card Validator was separately submitted the exact https://www.indiegemdispatch.com/ address. Its log confirmed Page fetched successfully, 27 metatags found, summary_large_image found, and Card loaded successfully. Its redirect warning points to the intended canonical root. This validator no longer renders a visual card preview and links to Tweet Composer instead. No social post was published as part of this work.

- A fresh unsent X composer draft using the exact www homepage URL visibly rendered the large branded image and current title. Screenshot proof is stored outside the repository in outputs/x-social-preview-fixed.png. The publish button was never clicked.

## Cache behavior

Platforms cache HTML/card data independently. A newly versioned image avoids stale image bytes once the platform reads the new metadata, but cannot force every old post or message to refresh immediately. Keep canonical URLs stable. Use the platform's debugger/validator to request a fresh scrape where available. Do not permanently add tracking/cache-busting query strings to all links or alter SEO canonicals to chase social caches.
