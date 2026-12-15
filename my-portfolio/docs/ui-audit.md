# UI / UX Audit

Read-only review followed by a targeted polish pass. Scope: the portfolio in
both themes at **390×844, 768×1000, 1024×900, and 1440×1000**.

- **Royal Purple** (`vibrant`) — default dark theme.
- **Minimalist** — light theme.
- Date: December 15, 2026.
- Reference screenshots: [`.opencode/shots/after-ux/`](../.opencode/shots/after-ux/).

## Method

1. Source review of every section, the navigation, contact form, project
   dialog, carousel, chat widget, and theme hook.
2. WCAG contrast calculation for each text/surface pairing.
3. Full-page screenshots in both themes at all four widths.
4. Headless Chrome interaction checks for the skip link, form validation,
   mobile menu, chat focus handling, scroll lock, and theme restore.
5. `npm run lint`, `npm run build`, and the API TypeScript check.

This was not a full axe/WAVE audit. Automated rule coverage is listed as a
deferred item.

## Findings

| ID | Severity | Area | Finding | Status |
| --- | --- | --- | --- | --- |
| A1 | P1 | Keyboard | No skip link; keyboard users tabbed through the whole nav before reaching content. | Fixed |
| A2 | P1 | Touch | Carousel pagination buttons were 1px tall. | Fixed |
| A3 | P1 | Forms | Native validation bubbles bypassed the custom message; no `aria-invalid`, `aria-describedby`, or error summary. | Fixed |
| A4 | P1 | Contrast | `text-primary-light` on card surfaces measured 4.21:1 and on the dark band 4.44:1. | Fixed |
| A5 | P1 | Chat | Assistant replies were visual only; no live region announced them. | Fixed |
| A6 | P2 | Theme | Minimalist visitors saw the dark theme until React applied the stored class. | Fixed |
| A7 | P2 | Chat | No focus return to the launcher, no mobile scroll lock, truncated header and placeholder. | Fixed |
| A8 | P2 | Navigation | Mobile menu ignored Escape and outside clicks; focus was not restored. | Fixed |
| A9 | P2 | Focus | Several controls changed border color only, with no visible ring. | Fixed |
| A10 | P2 | Performance | Below-fold portrait and project images loaded eagerly. | Fixed |
| A11 | P2 | Layout | The floating chat launcher could cover the contact submit button at the end of the page. | Fixed |
| A12 | P2 | Content | Resume card said "Available on request" while offering a download. | Fixed |
| A13 | P3 | Typography | Five labels used 9px text. | Fixed |
| A14 | P3 | Metadata | No Open Graph or Twitter card tags. | Partly fixed |
| A15 | P3 | Performance | Google Fonts loaded through a CSS `@import`. | Fixed |
| D1 | P3 | Metadata | No 1200×630 Open Graph image. | Deferred |
| D2 | P3 | Performance | `interntrack-mobile-banner.png` is ~700 KB. | Deferred |
| D3 | P3 | Tokens | Hardcoded theme colors and `!important` status overrides remain. | Deferred |
| D4 | P3 | Testing | No automated accessibility check in CI. | Deferred |

## What changed

### Keyboard and focus

- Added a **Skip to content** link that focuses `main#main-content`.
- Mobile menu closes on Escape and outside press; Escape returns focus to the
  toggle.
- Chat opens into the message field, closes on Escape, and returns focus to the
  launcher. Opening the mobile drawer locks page scroll.
- Project dialog already trapped Tab and returned focus; its visible focus
  styles now use a ring instead of a border-only change.
- Carousel arrow keys call `preventDefault()` so they no longer scroll the page.

### Forms

- `noValidate` hands validation to the component, so messages are consistent.
- Each invalid field gets `aria-invalid="true"` and `aria-describedby` pointing
  at its message.
- A focusable `role="alert"` summary lists every error and links to the field.
- Editing a field clears its error and any stale success banner.
- Success moves focus to the confirmation message; API failures use
  `role="alert"`.

### Contrast

- Small accent text now uses `text-primary-soft` (6.55:1 on cards).
- `text-primary-light` is reserved for icons, borders, and focus rings.
- Filled purple buttons hover to `bg-primary/90` instead of a lighter purple,
  keeping white text readable.
- Project dialog section headings moved from `primary-light` to `primary-soft`.

### Theme and metadata

- An inline pre-paint script applies the stored theme before React boots.
- Google Fonts moved from a CSS `@import` to preconnected `<link>` tags.
- Added Open Graph and Twitter title/description tags.
- The page still defaults to Royal Purple when storage is unavailable.

### Images and layout

- Portrait, project cards, and dialog screenshots use `loading="lazy"` and
  `decoding="async"`; the hero portrait stays eager.
- Contact section adds bottom padding so the fixed launcher cannot cover the
  submit button.
- 9px labels raised to 10px.
- Resume copy now reads "PDF · Curriculum Vitae" without the contradicted
  "Available on request" line.

## New section: Now

`src/components/Now.tsx` sits between **My Journey** and **Live GitHub
Contributions**. It is a three-column editorial band:

- **Building** — the ongoing capstone project from `shared/portfolio.ts`.
- **Learning** — `identity.currentFocus` plus the learning-journey categories.
- **Open to** — `profile.openTo`, location, and education.

It links back to Projects, My Journey, and Contact, uses only existing facts,
respects reduced motion, and is intentionally kept out of the six-item nav.

## Verification

| Check | Result |
| --- | --- |
| `npm run lint` | Pass — one pre-existing fast-refresh warning in `src/components/ui/button.tsx` |
| `npm run build` | Pass — TypeScript project build and Vite production build |
| `npx tsc -p api/tsconfig.json --noEmit` | Pass |
| Skip link visible and focuses main | Pass |
| Empty submit: 3 errors, summary focused, fields described | Pass |
| Editing clears errors and `aria-invalid` | Pass |
| Mobile menu Escape closes and restores focus | Pass |
| Chat opens with input focused and live region present | Pass |
| Chat Escape closes, restores focus, unlocks body scroll | Pass |
| Stored minimalist theme applied to `<html>` on reload | Pass |
| Screenshots at 390 / 768 / 1024 / 1440, both themes | Captured in `.opencode/shots/after-ux/` |

## Deferred work

1. **Open Graph image.** Add a 1200×630 raster image and point `og:image` and
   `twitter:image` at it. No image is referenced today, so nothing is broken.
2. **Image weight.** Convert `interntrack-mobile-banner.png` (~700 KB) to WebP
   and re-check quality. The current build flags it as the largest asset.
3. **Token consolidation.** Move hardcoded `ShaderBackground` colors and status
   overrides into documented tokens. See [`DESIGN.md`](../DESIGN.md#known-gaps).
4. **Automated checks.** Add axe or Playwright accessibility assertions to CI so
   focus, landmark, and contrast regressions are caught automatically.
5. **Manual screen-reader pass.** VoiceOver/NVDA read-through of the chat live
   region and error summary in a real browser session.

## Remaining risks

- Mobile chat and project dialogs both lock body scroll. Escape now gives the
  project dialog priority, but a shared scroll-lock counter would be safer if a
  third overlay is added.
- The GitHub calendar is a third-party component; its internal markup and
  keyboard behavior are outside this audit.
- The 3D skills scene has a WebGL fallback, but the audit did not measure frame
  rate on low-end mobile hardware.
