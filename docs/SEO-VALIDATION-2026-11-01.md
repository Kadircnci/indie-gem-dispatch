# Observed Google checks — November 1, 2026

Latest post-CMS audit and live Google observations: [SEO-AUDIT-2026-11-01.md](SEO-AUDIT-2026-11-01.md). Older counts and lab runs below are historical snapshots.

## Mobile PageSpeed lab baseline
Report: https://pagespeed.web.dev/analysis/https-indiegemdispatch-com/r0yu28lm2q?form_factor=mobile
Captured at 19:54 GMT+3, emulated Moto G Power, slow 4G, Lighthouse 13.6.0, first load. This is one homepage lab run from before the latest editorial update, not a field-data assessment or a ranking result.

- Performance 100; Accessibility 100; Best Practices 100; SEO 100.
- FCP 0.8s; LCP 0.9s; Total Blocking Time 0ms; CLS 0; Speed Index 2.5s.
- CrUX real-user data: not available.
- Non-blocking opportunities included render-blocking requests (estimated 170ms), LCP request discovery and dependency-chain review. No repeated runs were made to chase a better score.

## Google Rich Results Test
Report: https://search.google.com/test/rich-results/result?id=ej2U5UfQ3-UKbO4CZFyAiA
Tested Petaldoku news URL. Google reported two valid items: one Article and one BreadcrumbList. The initial article had a non-critical optional image warning. Its affiliated-project official artwork was subsequently added to the visible article, NewsArticle image and social metadata. That later image change has not been revalidated in a second Google run. A valid result is not a promise of a rich-result appearance.

## Search Console
The news sitemap was resubmitted after the initial fetch issue. The UI subsequently showed Successful, read November 1, and 1 discovered page. This describes Google's latest processed snapshot; the live sitemap now contains two news reports. General sitemap had a successful older 11-page snapshot. The newly generated general sitemap contains 17 public URLs. Discovery is not confirmed indexing.

## Editorial and deployed functionality
Two news reports are published (one explicitly affiliated announcement, one independent-source demo update). Four game entries are published. The independent report was cross-checked against the developer's official Steam announcement and Steam API, including the old/new title difference. Faraway Galaxy was added as a sourced directory discovery rather than falsely described as newly announced.

The new news route was visually checked in the browser; at 390px, document width and viewport both measured 390px. Builds/tests passed. News XML/RSS and live page statuses are checked separately from Google's processing.
