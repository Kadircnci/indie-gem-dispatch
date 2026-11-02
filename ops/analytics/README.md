# Indie Gem Dispatch analytics

Production GA4 account 414366133, property 561878498, web stream 16252403773, tag G-LFTCEE7Z53. Time zone Europe/Istanbul, standard GA4, no paid service enabled. The user personally accepted the GA terms on November 2, 2026. The existing unrelated Firebase property was not modified.

## Measurement

- `page_view`: consenting visits to public production pages, once per document load.
- `article_read`: 30 seconds in a visible news/guide document plus at least 90% article progress. It approximates engagement; it is not proof every word was read.
- `game_store_click`: official game-store link, with public game slug and store hostname.
- `generate_lead`: only after the private submission backend responds successfully. A DM composer opening or failed submission does not trigger it. Marked as a GA4 key event, without an invented monetary value.

GA4 loads only after explicit analytics consent. Advertising consent remains denied; Google signals/personalization are disabled. Browser DNT/GPC prevent optional collection. Query strings/fragments, referrer paths, contact details, form values and submission reference IDs are excluded. Enhanced measurement is off to avoid automatic form collection or duplicate events. Analytics preferences can withdraw consent, remove GA cookies and reload with measurement disabled. Admin pages do not load analytics. Vercel's existing aggregate analytics and private intake still work independently.

## Read-only MCP

The official PyPI analytics-mcp 0.8.0 server is installed locally with uv, registered in Codex as google-analytics, and launched WITHOUT --allow-write. The Codex allowlist includes only its nine read tools. The MCP initialization and tool list passed; no write tool is exposed.

Google Cloud project: igd-analytics-20261102. Analytics Data and Admin APIs enabled, no billing account linked and no billable runtime created by this setup. Principal: igd-analytics-reader@igd-analytics-20261102.iam.gserviceaccount.com. No Cloud project roles were assigned. The owner explicitly approved Viewer access only on the IGD GA4 property; email notification was disabled. A real account-summary API call returned ONLY this property with can_edit=false.

The owner generated/downloaded the service-account JSON themselves. It was verified for expected project/type/email and moved out of Downloads to ~/.config/indie-gem-dispatch/google-analytics-reader.json (folder 700, file 600). Never copy it into this repository, public assets, Vercel env, a zip, screenshots or chat. Revoke the key and Viewer grant if access is no longer wanted. MCP configuration contains its path, not the private key.

Run the end-to-end check from the repository:

    /Users/jarvis/.local/share/uv/tools/analytics-mcp/bin/python ops/analytics/verify_mcp.py

It invokes the actual MCP protocol, confirms read-only tools, lists accessible accounts, retrieves this property and reads realtime event totals. The server can answer page/report/funnel queries via that connection. The current chat tool list may require a host MCP reload/restart to expose a newly registered local server; the protocol-level connection is independently verified.

## Observed validation

Build, TypeScript, 20 automated tests passed. A consenting browser produced page_view, article_read and game_store_click events visible through the actual MCP realtime report. The observed setup snapshot contained 4 page_view, 1 article_read and 1 game_store_click events (plus automatic session/engagement events). It includes QA/setup traffic, not evidence of organic growth. No fake production game application was created to manufacture a conversion. Local isolated success/failure tests verify that only a backend-confirmed save emits the submission event.

## Interpreting growth

Compare GA4 organic landing-page engagement and actual conversion rates with Search Console impressions/clicks/CTR/position for matching dates and URLs. Search Console clicks and GA4 users/sessions differ by definition, consent and blocking; do not expect identical totals. Do not attribute setup/test traffic to Google growth or invent rankings before reports contain evidence.

Search Console linking: the owner UI successfully linked the verified https://indiegemdispatch.com/ URL-prefix property to the production web stream on November 2, 2026. The integration table confirmed success. Search data processing and sufficient post-installation traffic are still needed for meaningful comparisons.

Consent withdrawal was also tested in the live browser: choosing Decline in Analytics preferences reloaded the page with zero Google tag script elements. The backend-success tracking test verifies success emits one submission signal and failure emits none.
