# Indie Gem Dispatch

Live: https://indiegemdispatch.com/

A lightweight, static indie-game discovery and editorial site. Preserves the original pixel-art landing page; generates game directories, detail pages, articles, sitemap and metadata from JSON content. Vercel Analytics and sampled Speed Insights are integrated. A dedicated Free Supabase project stores private submissions and aggregate conversion counts. The protected /admin inbox supports manual review. The original X DM option remains available.

## Develop and check

Node 24; `npm ci`, `npm run build`, `npm test`. Serve `public` with a static server that supports clean `.html` URLs (Vercel does). Build output is committed for portability; always edit `templates`, `src`, or `content` and rebuild.

## Publishing

GitHub repository: https://github.com/Kadircnci/indie-gem-dispatch (private). Vercel project: indie-gem-dispatch. Main is production; branches create previews through the connected Git integration. CI builds and validates pages on pushes and pull requests. No environment variables are required for the current static site.

## Editorial and growth

See docs/PRIVATE-INBOX.md for private intake and docs/OPERATIONS.md for content workflow, actual measurement coverage, Search Console, review limitations and the 8-week roadmap. Only verified facts are published. Unknowns remain unconfirmed; source-based overviews are distinguished from hands-on reviews.

## Costs

No paid service or upgrade was purchased. Vercel Hobby remains suitable only while the project is personal/non-commercial. Reassess before sponsorships or advertising. Custom analytics events and Speed Insights Plus are not enabled by this implementation.
