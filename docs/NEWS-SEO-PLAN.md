# News-led organic growth — implementation and backlog

Ranking and organic clicks are the business objective. No ranking guarantee is made. Do not buy manipulative links, manufacture news, stuff keywords or mass-produce derivative pages. Newsworthiness, original reporting, accurate facts and a clear specialist audience are the publishing criteria.

## Implemented this sprint
- Dedicated /news hub and permanent news URLs; prominent homepage entry and navigation.
- NewsArticle metadata, visible author link, publication timestamp, citations, corrections link and relationship disclosures.
- BreadcrumbList plus visible breadcrumb navigation on public pages.
- RSS feed and a dynamic news sitemap endpoint that includes only the last 48 hours, at most 1,000 stories. Older articles stay in the general sitemap.
- Large-image preview permission; existing social image, canonicals, static HTML, search indexing controls and private admin exclusions retained.
- First sourced affiliated-project announcement; Petaldoku's relationship disclosed both in the report and its game entry.
- Source validation and future-date rejection during build. Only confirmed facts; no invented review or reporting team.

## Next editorial work
- [ ] Build a source watchlist of official studio blogs, Steam announcements, festival organizers and press contacts; verify each source before use.
- [ ] Research 5–8 independent stories with actual news value. Ask developers for missing facts; record permissions for media.
- [ ] Publish on days with worthwhile news, initially targeting 1–2 researched reports per day as capacity allows. No quota-driven filler.
- [ ] Add original context: what changed, affected players/platforms, how to try it, confirmed dates and source limitations.
- [ ] Link every report to an accurate game entry; expand catalogue to 10 researched titles.
- [ ] Publish one researched evergreen guide weekly when sufficient first-hand work or sourced comparisons exist.
- [ ] Verify affiliate/ownership/sponsor disclosures before publication. Affiliated announcements are distinct from independent reporting.

## Technical and measurement queue
- [ ] Submit the news sitemap in Search Console and validate representative NewsArticle/Breadcrumb output with Google's Rich Results Test.
- [ ] Review indexed URLs and crawl issues in Search Console; distinguish discovery from indexing.
- [ ] Run mobile PageSpeed Insights baseline and address observed LCP/INP/CLS issues; field metrics require traffic. Do not invent scores.
- [ ] Add licensed editorial images with correct dimensions and WebP/AVIF derivatives where useful; branding thumbnails are not a substitute for relevant news imagery.
- [ ] Weekly: compare queries, pages, impressions, clicks and CTR over comparable windows; use actual evidence to choose follow-ups.
- [ ] After 30 days: assess recurring readership, store clicks and submissions alongside search traffic. Update articles only when substantive facts change.

## Google reference set reviewed
These are the applicable starting documents, not a claim to have memorized all Search Central documentation:
- https://developers.google.com/search?hl=tr
- https://developers.google.com/search/docs/fundamentals/creating-helpful-content
- https://developers.google.com/search/docs/essentials/spam-policies
- https://developers.google.com/search/docs/appearance/structured-data/article
- https://developers.google.com/search/docs/appearance/structured-data/breadcrumb
- https://developers.google.com/search/docs/crawling-indexing/sitemaps/news-sitemap
- https://developers.google.com/search/docs/appearance/google-discover
- https://developers.google.com/search/docs/appearance/core-web-vitals

## MCP assessment
The supplied SEOptimer article returned 403 in the web reader. Ahrefs and Windsor.ai are discoverable but not connected; no external MCP or paid account was installed. Keyword/competitor tools require their own data access and do not provide a ranking advantage simply by being installed. Existing Search Console access, source research, GitHub and browser QA are sufficient for this sprint. Evaluate external tools after obtaining real query data and checking account costs/permissions.

## Verification result for this deployment
Build, metadata/schema parsing, internal link and private-admin checks passed. Live /news, first news page, /feed.xml and /news-sitemap.xml returned 200; both XML feeds parsed successfully. GitHub CI passed. Browser inspection confirmed the article's visible affiliated-project disclosure. The PageSpeed API attempt returned a quota-exceeded error, so no mobile score or completed performance audit is claimed. News sitemap submission was initiated in Search Console; Google's processing is a separate external step.

## Follow-up completed
- Verified source watchlist added in SOURCE-WATCHLIST.md.
- One independent developer-update report and two independent game entries added (4 games total, 2 news reports total).
- Google Rich Results Test found valid Article and BreadcrumbList items; its optional image warning led to an affiliated-project image addition.
- News sitemap now shows Successful in Search Console (latest processed snapshot: 1 article).
- Mobile PageSpeed lab baseline completed through browser UI; all four categories scored 100 in one run. Field Core Web Vitals still lack sufficient data. See SEO-VALIDATION-2026-11-01.md for scope and report URLs.

## Discovery/index follow-up
Homepage indexing is now confirmed by URL Inspection. Access, release status and play-style filters and a second original guide are live. See DISCOVERY-AND-INDEXING.md for actual observations and remaining scope.
