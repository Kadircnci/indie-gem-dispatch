# Indie Gem Dispatch

English, responsive, build-free static website. No dependencies, paid APIs, database, tracking scripts or server functions. The only external image is official Fofumia artwork hosted by Steam. Original SVG crystal and chest illustrations are bundled locally; the original brand logo was not available as a usable standalone asset.

## Preview

Run from this folder:

```sh
python3 -m http.server 4173 --directory public
```

Open http://localhost:4173.

## Vercel

Hobby is restricted to personal, non-commercial projects. The owner confirmed this initial project is personal and non-commercial. Reassess hosting before commercial use: https://vercel.com/docs/limits/fair-use-guidelines

```sh
npx vercel@65.9.0 login
npx vercel@65.9.0 --prod
```

Use this folder as the project root. Framework: Other. Output directory: public. No build command or environment variables needed. `vercel.json` includes this configuration. Choose your personal Hobby account; do not upgrade to a paid plan.

An alternative static host is Cloudflare Pages: https://www.cloudflare.com/products/pages/. Upload the public folder using Direct Upload; review the current Free plan and terms for the intended use.

## Content and submissions

- Edit public/index.html for text and featured games; public/style.css for design.
- Each real game must have a verified official source. Fofumia source: https://store.steampowered.com/app/3459570/Fofumia/ (checked November 1, 2026).
- This is a discovery note, not a hands-on review. No review scores, audience counts or invented news are included.
- News has an honest empty state until real articles are ready.
- Submission form validates required fields and HTTP(S) URLs, prepares a private message, offers copy and opens X’s DM composer for @IndieGemHQ (recipient ID 2059724604457771010, verified from its public profile). It does not send automatically or store data. The visitor must sign in and send the private message on X. The receiving account must allow message requests from the visitor. If the prefilled message is missing or a pop-up is blocked, the copy and direct-link fallback remain available.
- Contact links to https://x.com/IndieGemHQ. No invented email address.
- No cookies or analytics are added by the application. Hosting providers and externally loaded Steam artwork can receive normal network request data.
- Canonical URL and sitemap are configured for https://indiegemdispatch.com/. A raster social preview image can be added later.

## Checks performed

JavaScript syntax validation; browser checks for mobile navigation, message preparation, encoded X URL, image loading and horizontal overflow. No X post was sent during testing.

## Live site

https://indiegemdispatch.com/
