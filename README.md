# Jai Kumar — Graphic Designer Portfolio

A static, build-less portfolio site. Plain HTML + CSS + JS, with GSAP, ScrollTrigger, and Lenis pulled from a CDN. Runs by opening `index.html` in a browser. Designed in the Webflow "Kiko" editorial mood: big serif type, full-bleed imagery, scroll-driven motion.

---

## Run it locally

Easiest:

```
open index.html
```

That double-clicks the file in your default browser and you're done.

If you'd rather serve it (recommended — some browsers gate `file://` features like service workers and certain `fetch` calls):

```
# from the project root
python3 -m http.server 8000
# then visit http://localhost:8000
```

Any tiny static server works (`npx serve`, `live-server`, `caddy`, etc.). No build step. No `npm install`.

---

## File structure

```
.
├── index.html                  # the whole single-page site
├── styles.css                  # all styles, mobile-first, dark mode included
├── script.js                   # GSAP + ScrollTrigger + Lenis, cursor, theme toggle, clock
├── favicon.svg                 # JK monogram, cream tile + orange accent
├── README.md                   # you are here
├── assets/                     # all imagery (renamed semantically)
│   ├── hero-01.png
│   ├── work-natureware-cover.png + work-natureware-01..06.png
│   ├── work-gaming-team-cover.png + work-gaming-team-01..02.png
│   ├── work-bonka-cover.jpg
│   ├── work-cafe-menu-cover.jpg
│   ├── work-food-flyer-cover.jpg
│   ├── work-poster-feel-nature.jpg + work-poster-relax-nature.jpg + work-poster-summer-party.jpg
│   └── work-illustration-cover.png + work-illustration-01..04.{png,jpg}
└── work/                       # case studies, one HTML per project
    └── natureware.html         # complete template — copy this to add more
```

---

## Where to change content

| What you want to change | Open this file | Look for |
|---|---|---|
| Hero headline / sub | `index.html` | `<section class="hero">` |
| Hero image | `assets/hero-01.png` (replace the file) | same name |
| Selected Work cards (title, year, category, cover image) | `index.html` | `<section class="work">` |
| About copy + stats | `index.html` | `<section class="about">` |
| Services | `index.html` | `<section class="services">` |
| Process steps | `index.html` | `<section class="process">` |
| Testimonials | `index.html` | `<section class="testimonials">` |
| Journal posts | `index.html` | `<section class="journal">` |
| Email / socials | `index.html` | `<section class="contact">` |
| Theme colors | `styles.css` | `:root { --bg, --ink, --accent, ... }` (and `[data-theme="dark"]` block) |
| Type scale | `styles.css` | `h1, h2, h3` selectors near the top |
| Breakpoints / container widths | `styles.css` | The `@media` rules at the top of the file (640 / 1024 / 1440 / 2000) |
| Animation timing / triggers | `script.js` | numbered sections, esp. §9 intro and §11 reveals |
| Footer copyright / credits | `index.html` | `<footer class="footer">` |

---

## Adding a new case study

Six case study pages are stubbed but not yet built: `gaming-team`, `bonka`, `cafe-menu`, `food-flyer`, `poster-series`, `sketchbook`. Use `work/natureware.html` as the template.

Steps:

1. **Duplicate the template** — `cp work/natureware.html work/your-slug.html`.
2. **Update the head** — title, description.
3. **Swap the content** — the page is split into clearly labeled sections (`case-header`, `case-cover`, `case-overview`, `case-process`, `case-gallery`, `case-outcome`, `case-next`). Replace text and image paths.
4. **Update image paths** — keep them `../assets/work-[slug]-*.{png,jpg}`. The script.js `clip-path` reveal and `case-cover` parallax already target `.case-media img` and `.case-cover img` — no JS changes needed.
5. **Update the next-project link** at the bottom of the case study so it points to whichever project should come next.
6. **Wire up the card link** on the homepage. In `index.html`, the corresponding `<a class="work-card">` already points at `work/your-slug.html`.

Naming guide for new image assets:

- Cover: `work-[slug]-cover.{png,jpg}`
- Gallery: `work-[slug]-01.{png,jpg}`, `work-[slug]-02.{png,jpg}`, …

Drop them into `assets/` and they're picked up automatically.

---

## Deployment

The site is fully static. Pick whichever host you prefer:

### Vercel — drag and drop

1. Go to [vercel.com/new](https://vercel.com/new), choose "Other" as the framework.
2. Drag the project folder into the upload area, or push to GitHub and connect.
3. Vercel will deploy it to `your-project.vercel.app` automatically. No build settings to configure.

### Netlify — drag and drop

1. Go to [app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag the entire project folder onto the page.
3. Done — you'll get a `random-name.netlify.app` URL. Add a custom domain from the site settings.

### GitHub Pages

1. Push the repo to GitHub.
2. Repo settings → Pages → choose the branch (e.g. `main`) and the root folder (`/`).
3. Site lives at `username.github.io/repo-name/`.

### Custom server / FTP

Upload the contents of the project folder verbatim. There is no `dist/` or `build/` step — what you edit is what gets served.

---

## Browser support and performance

- Targeting evergreen browsers (Chrome, Safari, Firefox, Edge — last two major versions).
- Uses `clamp()`, CSS variables, `color-mix()`, `aspect-ratio`, `:has()` cousins, and modern Grid features. IE11 not supported.
- Fonts (Fraunces, Inter, JetBrains Mono) load from Google Fonts with `font-display: swap` so text appears before the webfont arrives.
- All decorative images use `loading="lazy"`. The hero image uses `loading="eager"` since it's above the fold.
- Animations are gated behind `prefers-reduced-motion` — users who set this preference get opacity-only fades.

---

## Accessibility

- Semantic HTML5 (`header`, `nav`, `main`, `section`, `article`, `footer`) — no `div` soup.
- Skip-to-content link, focus-visible outlines on every interactive element.
- Mobile menu manages `aria-expanded`, `aria-hidden`, body scroll-lock, and ESC-to-close.
- `aria-label` on every icon-only button (theme toggle, hamburger).
- All images have meaningful `alt` text; decorative ornaments use `aria-hidden="true"`.
- The custom cursor is purely decorative (`aria-hidden`) and hidden entirely on touch devices and reduced-motion users.

---

## TODOs / known gaps

- 5 case study pages remain to be built: `gaming-team`, `bonka`, `cafe-menu`, `food-flyer`, `poster-series`, `sketchbook`. The card links exist; the pages don't yet. See "Adding a new case study" above.
- `assets/og-image.jpg` (1200×630) is referenced in the head but not yet created. Export a flat composition from the hero or footer wordmark to fill it.
- The "Poster Series" project assets carry Lorem-Ipsum placeholder text from their original templates. If you build that case study, consider cropping or masking those areas so the placeholder copy doesn't read at full bleed.
- The contact form is intentionally decorative — submission logs to the browser console and shows a success message. Wire it to Formspree, Netlify Forms, or your own endpoint when ready.
- Optional: add raster favicons (`favicon-32.png`, `apple-touch-icon.png`) for older browsers and iOS. The SVG covers most modern devices.

---

## Tech stack at a glance

- HTML5 + CSS (mobile-first, CSS variables, `clamp()`, Grid, Flexbox)
- Vanilla JS (no framework, no build step)
- [GSAP 3](https://gsap.com/) + [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) — animations
- [Lenis](https://lenis.darkroom.engineering/) — smooth scroll
- Google Fonts — Fraunces, Inter, JetBrains Mono
- All third-party JS loaded from `cdn.jsdelivr.net`; no `node_modules` required.

---

## License

Code: do what you want with it — the structure, CSS, and JS are reusable.

Imagery and copy: belong to Jai Kumar. Don't lift them for your own portfolio.
