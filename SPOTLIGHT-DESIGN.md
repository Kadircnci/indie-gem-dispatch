# Spotlight card design

The homepage uses a media layout inspired by the user-provided IGN Türkiye screenshot: a desktop category sidebar, four cover stories, an illustrated featured-game grid, a news feed, a discovery rail and original guides. Mobile uses a menu and a two-column cover grid. There are no advertising slots. The live reference site was blocked by browser safety policy, so the supplied screenshot was the design reference. News and game directory cards use the same GlowCard. Original pixel-art brand assets remain in use; the lead news gem illustration is decorative, not a purported screenshot.

## Structure

- `components/ui/spotlight-card.tsx`: reusable React/TypeScript component; supports children, className, glowColor, size, width, height and customSize.
- `components/ui/spotlight-card-demo.tsx`: three-color responsive example.
- `components.json`: shadcn-compatible component aliases and stylesheet configuration. Shared UI belongs in `components/ui` so imports and future CLI additions use one consistent location.
- `lib/utils.ts`: shadcn-style `cn` helper using clsx and tailwind-merge.
- `tsconfig.json`: strict TypeScript, React JSX and `@/*` aliases.
- `src/tailwind.css`: Tailwind v4 utilities. Preflight is omitted intentionally to preserve the existing site typography and forms.
- `src/style.css`: existing global styles; `src/spotlight.css`: card and new homepage styles. The build combines these into `public/style.css`.
- `scripts/homepage.mjs`: homepage layout, using existing JSON content.

Install with `npm ci`. Run `npm run build`, `npm run typecheck` and `npm test`. No separate Next.js migration or shadcn initialization is required.

## Adaptations from the supplied component

The original fixed-size demo becomes responsive content cards using customSize. Pointer coordinates update via one shared passive listener and one animation frame, with cleanup and no per-frame React state. Styles are emitted once, rather than inserting the same style element into every card. The TypeScript style object supports dimensions and CSS variables. `touch-action: auto` preserves scrolling and zoom gestures. Reduced-motion and non-hover users get a static border; keyboard focus remains visible.

Cards are rendered to HTML at build time with React's server renderer, then hydrated only for the pointer enhancement. The small loader skips the React bundle on devices without a fine pointer and with reduced motion enabled. Pages without these cards do not load the enhancement. Titles, descriptions, links and disclosures are available before JavaScript. Game filter attributes remain on the outer card nodes.

Implementation references: [React hydrateRoot](https://react.dev/reference/react-dom/client/hydrateRoot), [Tailwind CLI](https://tailwindcss.com/docs/installation/tailwind-cli).

No new provider, backend migration, external image service, paid service or tracking event was introduced.

## Editorial media layout

`src/media-home.css` contains the new homepage-only layout. `content/artwork.json` records official store asset URLs and source pages, retrieved from the Steam public store API on November 1, 2026; Petaldoku uses existing local artwork. External artwork is loaded directly from the official Steam CDN. Card imagery can therefore depend on that CDN. Article headlines remain unchanged; optional `homeTitle` fields provide shorter cover captions. Sidebar category and discovery links use the existing game finder URL filters.
