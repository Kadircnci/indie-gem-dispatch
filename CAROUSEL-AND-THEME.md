# Latest stories carousel and shared site design

The UI Layouts [Framer Carousel](https://21st.dev/@uilayout.contact/components/framer-carousel) is adapted in `components/ui/framer-carousel.tsx`. It appears above the homepage's “Indie games. In the spotlight.” heading. It shows the six most recently published news stories and guides (four available at launch), sorted by actual publication date. New JSON content joins the carousel at the next deployment.

The carousel uses Motion's spring transitions, with a stacked card treatment, previous/next buttons, story selectors, position announcements and left/right keyboard controls. It never autoplays. Controls stop at the first and last story. Reduced motion is respected via MotionConfig. The cards have reserved dimensions, and hidden slides cannot receive keyboard focus. Article links and a no-JavaScript fallback are rendered into the initial HTML. Motion uses LazyMotion/domAnimation, and React is shared with the existing GlowCard islands rather than bundled twice.

The stylesheet `src/site-theme.css` and shared shell in `scripts/homepage.mjs` apply the homepage design to news, guides, game listings, game pages, About, Contact, submissions, editorial/privacy pages, the private admin page and the 404 page. The admin remains noindex and has no analytics scripts. Existing database permissions, authentication and submission handlers were not changed.

Space Grotesk is self-hosted under `public/assets/fonts/`, including its OFL license. The variable Latin font is 22,288 bytes; a separate Latin Extended subset supports additional characters. WOFF2, font-display: swap and a same-origin Latin preload avoid a third-party font stylesheet and keep text available while the font loads. Font choice does not guarantee rankings. Existing canonical URLs, metadata, structured data and the sitemap remain in place.

Navigation and action icons are Lucide SVGs, generated statically by `scripts/icons.mjs`; carousel controls also use Lucide React. There are no emoji icons or platform-dependent arrow/menu glyphs in the generated UI. Original pixel-art brand SVG assets remain.

Validation: build, strict TypeScript and the existing site tests; browser checks for carousel ordering, next/previous/boundary/keyboard controls, responsive layout, navigation, filtered game results and submission form structure. No private test submission or message was sent.

References: [Motion accessibility](https://motion.dev/docs/react-accessibility), [LazyMotion](https://motion.dev/docs/react-lazy-motion), [web.dev font best practices](https://web.dev/articles/font-best-practices).
