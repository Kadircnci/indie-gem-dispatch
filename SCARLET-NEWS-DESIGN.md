# Scarlet Snow and article layout

The color tokens in `src/scarlet-tokens.css` come from the user's supplied Scarlet Snow CSS. Space Grotesk remains self-hosted. `src/scarlet-theme.css` maps the existing site to those tokens: neutral snow/white and charcoal surfaces, scarlet accents, and red GlowCard pointer highlights. Primary button and small text shades are adjusted within the red palette for readable contrast.

Appearance follows the system preference initially. The header toggle saves an explicit light/dark preference to `localStorage` under `igd-theme`; a small script in the HTML head applies it before styles paint. Theme changes also synchronize across tabs. No cookie, account change, network request or tracking event is involved.

Navigation now has Home, News, Games, Guides and Submit a game. Repeated filter destinations were removed from the sidebar and mobile navigation. The game finder retains its actual filtering controls. The search form's styles are isolated from generic inner-page form styles: the measured input is 177×42 px at a 1440 px desktop viewport, at the same x/y position on Home, Games and an article. Responsive sidebar dimensions still follow the viewport consistently.

`src/news-page.css` and `scripts/news-page.mjs` provide the news layout: category, word-count-derived estimated reading time, headline/deck, author/date, copy/share controls, large credited cover, readable sections, desktop contents rail/mobile contents disclosure, game facts, original sources, author card and actual related stories. There are no invented scores, comments, view counts or reviews. The Pizzapocalypse cover uses a 1920×1080 official screenshot supplied by the Steam store API, linked to its original game source. Petaldoku retains the supplied affiliated-project artwork and disclosure.

The IGN URL could not be read: web access failed and the browser had previously blocked IGN under its site-safety policy. This layout is an editorial implementation of the user's requested structure; it is not represented as a verified exact reproduction of that inaccessible article.

Validation includes build/strict TypeScript/site tests, theme toggle and navigation persistence, identical sidebar geometry across pages, copy-link feedback, contents anchors, game filtering, mobile menu and 320/390 px overflow checks. Existing canonical URLs and NewsArticle data remain; the primary image metadata now matches each article cover. Admin authentication, private submissions and tracking exclusions remain unchanged.
