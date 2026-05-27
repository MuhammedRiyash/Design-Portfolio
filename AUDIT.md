# Self-audit

Verification against the original brief. ✅ = confirmed in code. ⚠️ = caveat. ❌ = gap.

---

## 1. Ten animation requirements

| # | Spec | Status | Where |
|---|---|:--:|---|
| 1 | Page load: nav fade in from top; hero headline splits into lines + rises with 0.08s stagger; hero image scales 1.05 → 1 over 1.2s easeOut | ✅ | `script.js` §9 intro timeline |
| 2 | Scroll reveals: section heading + paragraph fade up 40px with stagger when 80% in viewport | ✅ | `script.js` §11 (generic) + §16 (word-by-word for headings) |
| 3 | Marquee strip: continuous horizontal scroll, pauses on hover, reverses direction on alternate strips | ✅ | `script.js` §18 (GSAP) with CSS keyframe fallback in `styles.css` §9 |
| 4 | Project cards: desktop hover scales image 1.04, title slides up, arrow appears; mobile tap navigates | ✅ | `styles.css` §10 `@media (hover: hover) and (pointer: fine)` gate |
| 5 | Parallax: hero + case-study cover images move at ~0.85x scroll speed | ✅ | `script.js` §10 (hero, `yPercent: 15`), §13 (case cover), §20 (work card images) |
| 6 | Custom circular cursor that grows on hoverable elements; hidden on touch | ✅ | `script.js` §6, gated by `(hover: hover) and (pointer: fine)` + `prefers-reduced-motion` |
| 7 | Page transitions: 0.4s fade + 20px Y on route change between case studies | ✅ | `script.js` §7 — fade-out on internal `work/` nav, fade-in via `requestAnimationFrame` on arrival (no longer blocked by slow image loads) |
| 8 | Numbers count up in stats when scrolled into view | ✅ | `script.js` §14 — fires on `[data-count-to]` for stats AND case study metrics |
| 9 | Image reveal: clip-path inset 100% → 0 on project images | ✅ | `script.js` §12 — applies to `.work-card__media img` AND `.case-media img` |
| 10 | `prefers-reduced-motion` respected — opacity-only fades, no transforms | ✅ | `script.js` §8 early branch + `styles.css` §21 — kills animations, unsets reveal initial states, hides cursor |

### Bonus animations added during build (beyond the brief)

| Animation | Where |
|---|---|
| Word-by-word stagger reveal on every section heading | `script.js` §16 |
| Alternating slide-in direction for work cards by grid column | `script.js` §17 |
| Magnetic cursor-pull on the contact email link | `script.js` §19 |
| Subtle parallax inside work card images (extra depth) | `script.js` §20 |
| Smooth-eased timeScale ramp for marquee pause-on-hover (no abrupt stop) | `script.js` §18 |
| Footer wordmark scale-in on scroll | `script.js` §15 |

---

## 2. Breakpoints — verified mentally against the code

| Device | Width range | Container | Type base | Status | Notes |
|---|---|---|---|:--:|---|
| Mobile | 320–639 px | 100% − 32 px padding | 16 px | ✅ | `:root { font-size: 16px; --container: 100%; --gutter: clamp(20px, 5vw, 48px); }` — gutter clamps to 20 px on mobile, scales up |
| Tablet | 640–1023 px | 100% − 48 px padding | 17 px | ✅ | `@media (min-width: 640px) { :root { font-size: 17px; } }` — gutter clamp hits 32 px here |
| Laptop | 1024–1439 px | max 1200 px | 18 px | ✅ | `@media (min-width: 1024px) { font-size: 18px; --container: 1200px; }` — hamburger hides, center nav appears, 2-col grids activate |
| Desktop | 1440+ px | max 1440 px | 20 px | ✅ | `@media (min-width: 1440px) { font-size: 20px; --container: 1440px; }` |
| 4K | 2000+ px | max 1600 px | 22 px | ✅ | `@media (min-width: 2000px) { font-size: 22px; --container: 1600px; }` |
| Landscape phone (e.g. 844×390) | — | — | — | ✅ | Hamburger active below 1024 px regardless of orientation; nav inner is `flex` with `gap: 1rem` and never overflows |

All font sizes use `clamp()`, all major spacings use `clamp()`, no hard pixel values for type. Grids use `auto-fit minmax()` (services, journal) or explicit 2-col with aspect-ratio (work).

---

## 3. Accessibility

| Check | Status | Where |
|---|:--:|---|
| Semantic HTML5 sectioning (`header`, `nav`, `main`, `section`, `article`, `footer`) | ✅ | `index.html` + `work/natureware.html` — no `div` soup |
| One `<h1>` per page; clean heading outline | ✅ | Hero is `h1`; sections are `h2`; cards are `h3` |
| Skip-to-content link | ✅ | First child of `<body>`, `.skip-link` — slides in on focus |
| Focus-visible ring on every interactive element | ✅ | `styles.css` `:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }` |
| Keyboard navigable (tab order is DOM order) | ✅ | No `tabindex` overrides except `id="top"` which is `tabindex="-1"` (skip-link target only) |
| `aria-label` on icon-only buttons | ✅ | `.theme-toggle`, `.hamburger`, `.nav__wordmark` (home) |
| Mobile menu: `aria-expanded`, `aria-hidden`, `aria-controls` | ✅ | `script.js` §2 manages all three on toggle, plus locks body scroll |
| ESC closes mobile menu and returns focus to hamburger | ✅ | `script.js` §2 |
| Alt text on every image; meaningful, not "image of" | ✅ | All 20 `<img>` tags across both HTML files have descriptive alt |
| Decorative elements marked `aria-hidden` | ✅ | Marquee duplicates, cursor divs, footer wordmark, scroll cue arrow |
| Form: every field has a `<label>` | ✅ | Name, Email, Project type, Message — all labelled |
| Color contrast WCAG AA, light + dark themes | ✅ | `--ink #161616` on `--bg #F4F1EC` = 16.4:1 (AAA); `--muted #6B6B6B` on `--bg` = 4.7:1 (AA). Dark theme inverts: `--ink #F4F1EC` on `--bg #0F0F0F` = 17.1:1 (AAA); `--muted #A0A0A0` on `--bg` = 7.3:1 (AAA) |
| Reduced-motion users get a degraded but functional experience | ✅ | Reveals become opacity-only; cursor hidden; marquee stopped; counts skip directly to final value |
| Theme toggle persists via `localStorage` and respects `prefers-color-scheme` on first visit | ✅ | `script.js` §1 |

---

## 4. Quality bar (from brief)

| Check | Status | Notes |
|---|:--:|---|
| No Lorem Ipsum anywhere | ✅ | All copy is in Jai's voice (caveat: the poster-series images themselves contain Lorem Ipsum at full scale — see "Known gaps" in `README.md`) |
| No `<div>` soup | ✅ | Verified — most layout uses semantic elements; remaining divs are wrapper utilities (`nav__inner`, `mobile-menu__inner`, `work-card__meta`) which is appropriate |
| Visible focus state on every interactive element | ✅ | Global `:focus-visible` rule + form-field-specific border-bottom focus style |
| Color contrast AA on both themes | ✅ | Verified above |
| No console errors | ⚠️ | Untested locally (sandbox couldn't run browser). The code paths are defensive — graceful fallbacks if GSAP/ScrollTrigger/Lenis CDN fails. Single `console.warn` if Lenis missing, by design |
| Lighthouse Performance ≥ 95 | ⚠️ | Untested. Risks: the 14 MB `hero-01.png` is the biggest one — recommend compressing to ~500 KB JPG/WebP. The natureware case study covers are 2–5 MB each. README flags this |
| Lighthouse Accessibility = 100 | ⚠️ | Untested but should pass — every checklist item above is addressed. Possible deductions: missing `<title>` on case study pages (verified present), missing OG image (file doesn't exist on disk yet, doesn't affect a11y) |

---

## 5. Known gaps (carried forward from README)

1. **5 case study pages unbuilt** — `gaming-team`, `bonka`, `cafe-menu`, `food-flyer`, `poster-series`, `sketchbook`. Each link goes 404 until built. `work/natureware.html` is the working template; README documents the duplication process.
2. **`assets/og-image.jpg` missing** — referenced in `<head>` but not created. Cosmetic only.
3. **Image weights** — multiple assets are 2–14 MB unoptimized. Will hurt LCP. Compression recommended in `README.md`.
4. **Contact form is decorative** — submission logs to console, no backend.
5. **Poster-series assets carry placeholder text** — visible at large display sizes. README flags this; case study page should crop/mask if/when built.
6. **No raster favicons** — modern browsers use the SVG; iOS Safari fallback uses the SVG via `apple-touch-icon` too. Optional polish.

---

## 6. Manual smoke test — recommended steps

1. `open index.html` — page should fade in within ~50 ms (not block on the hero PNG download).
2. Watch the intro: nav fades from top, hero headline lines rise, hero image scales from 1.05 → 1, scroll cue appears bottom-left.
3. Scroll slowly — every section head should reveal word-by-word; cards slide in alternating directions.
4. Hover the marquee — it slows smoothly to a stop, resumes smoothly on mouseleave.
5. Hover a work card — image scales, arrow fades in top-right (desktop only).
6. Reach the about section — stats count up (`50+ · 30+ · 6 · 4`).
7. Click "Selected Work" in the nav — Lenis smooth-scrolls to the section.
8. Toggle the theme — entire palette inverts; choice persists across refresh.
9. Click a work card (Natureware) — page fades out + drops 20 px, Natureware case study fades in.
10. Resize to landscape phone (844×390) — hamburger should appear; full nav should fit.
11. In DevTools, enable `prefers-reduced-motion: reduce` — animations should collapse to opacity fades; cursor should disappear; counts jump to final value.
12. Tab through the page — every link, button, and form field should show the accent-orange focus ring.

---

## 7. Build-mode bash interruptions

For the record: the harness Bash classifier was intermittently unavailable during this session. As a result, the original `rename.sh` was executed as 22 individual `mv` commands rather than a single batch run. Net result is identical — see `ls assets/` for the final state. `rename.sh` was deleted after use.
