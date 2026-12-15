# Design System

Reference for the Royal Purple portfolio. It documents the tokens that already
exist in the codebase, the rules that keep both themes readable, and the
patterns new sections should reuse. It does not replace the source files.

## Source of truth

| Concern | File |
| --- | --- |
| Theme variables, Tailwind theme, theme overrides | [`src/index.css`](src/index.css) |
| Theme switching and persistence | [`src/hooks/useTheme.ts`](src/hooks/useTheme.ts) |
| Pre-paint theme restore | [`index.html`](index.html) |
| Shared copy and facts | [`shared/portfolio.ts`](shared/portfolio.ts) |
| Section composition | [`src/App.tsx`](src/App.tsx) |

## Theme model

Two themes share one component tree.

- **Royal Purple** (`vibrant`) is the default and the primary identity. It is
  dark, editorial, and violet.
- **Minimalist** (`minimalist`) is the light secondary theme. It uses warm
  paper, near-black text, and the same serif display face.

`useTheme()` toggles `.theme-minimalist` on `<html>`, adds or removes `.dark`,
sets `color-scheme`, and stores the choice under `portfolio-theme`. The inline
script in `index.html` applies the stored class before first paint so light
theme visitors never see a dark flash.

Never hardcode a theme decision in a component. Read `isMinimalist` from
`useTheme()` or use a token that already resolves per theme.

## Token architecture

The system is mid-migration from raw values to semantic tokens. Treat it as
three layers.

```
Primitive values        #100718, #8b5cf6, Cormorant Garamond
        ↓
Semantic tokens         bg-primary, text-secondary, primary-soft
        ↓
Component recipes       section shell, card, form field, dialog
```

### Layer 1: primitive values

These are the raw colors declared in `@theme` and `.theme-minimalist`.

| Token | Royal Purple | Minimalist | Role |
| --- | --- | --- | --- |
| `--color-bg-primary` | `#100718` | `#fafaf9` | Page background |
| `--color-bg-dark` | `#1a0b24` | `#ffffff` | Alternating section band |
| `--color-bg-card` | `#21102e` | `#ffffff` | Cards, dialogs, panels |
| `--color-primary-light` | `#8b5cf6` | `#1c1917` | Icons, borders, focus rings |
| `--color-primary-soft` | `#a78bfa` | `#44403c` | Small accent text, links |
| `--color-text-primary` | `#f5f3ff` | `#1c1917` | Body and headings |
| `--color-text-secondary` | `#a9a1b5` | `#57534e` | Supporting copy, labels |
| `--color-accent-gold` | `#c4a76a` | `#c4a76a` | Sparse status highlight |

### Layer 2: semantic tokens

Tailwind utilities consume these names directly:

- Surfaces: `bg-bg-primary`, `bg-bg-dark`, `bg-bg-card`
- Text: `text-text-primary`, `text-text-secondary`
- Accent: `text-primary-soft`, `border-primary/40`, `bg-primary/10`
- Lines: `border-border`, usually at `/70` opacity

The shadcn layer in `@theme inline` maps HSL variables to `background`,
`foreground`, `card`, `primary`, `secondary`, `muted`, `accent`, `destructive`,
`border`, `input`, and `ring`. Those are used by `src/components/ui/*`, not by
the portfolio sections.

**Naming caution:** `primary` is the shadcn action color (HSL). It is not the
same as `primary-light` or `primary-soft`. Use `primary` for filled buttons,
`primary-soft` for small accent text, and `primary-light` for icons, borders,
and focus rings.

### Layer 3: component recipes

Component-level tokens do not exist yet. New components should compose the
semantic utilities instead of adding one-off hex values. See
[Component recipes](#component-recipes).

## Contrast rules

Measured with the WCAG relative-luminance formula. Ratios are against the
surface named in the table.

| Pairing | Ratio | Verdict |
| --- | --- | --- |
| `primary-light` `#8b5cf6` on `bg-primary` | 4.65:1 | AA normal text, barely |
| `primary-light` on `bg-card` | **4.21:1** | Fails AA normal text |
| `primary-light` on `bg-dark` | **4.44:1** | Fails AA normal text |
| `primary-soft` `#a78bfa` on `bg-card` | 6.55:1 | Passes AA |
| `primary-soft` on `bg-primary` | 7.24:1 | Passes AA |
| `text-secondary` on `bg-primary` | 7.93:1 | Passes AA |
| `text-secondary` on `bg-card` | 7.17:1 | Passes AA |
| `text-primary` on `bg-primary` | 17.97:1 | Passes AAA |
| `accent-gold` on `bg-primary` | 8.52:1 | Passes AA |
| White on shadcn `primary` `#6a29db` | 7.11:1 | Passes AA |
| Minimalist `primary-light` on `bg-primary` | 16.74:1 | Passes AAA |
| Minimalist `primary-soft` on `bg-primary` | 9.84:1 | Passes AA |
| Minimalist `text-secondary` on `bg-primary` | 7.30:1 | Passes AA |
| Minimalist `text-secondary` on card | 7.63:1 | Passes AA |

Rules:

1. Use `text-primary-soft` for accent text at 10–14px.
2. Reserve `text-primary-light` for icons, borders, rings, and large display
   text. Never use it for small text on card surfaces.
3. Do not lighten a filled purple button on hover while keeping white text.
   Use `hover:bg-primary/90` instead of `hover:bg-primary-light`.
4. Status colors (`green-400`, `red-400`, `amber-400`) are tuned for the dark
   theme and overridden for light in `index.css`. Add an override when you add
   a new status hue.

## Typography

| Role | Token | Family | Size | Notes |
| --- | --- | --- | --- | --- |
| Hero | `font-display` | Cormorant Garamond | `clamp(3.45rem, 7.2vw, 6.5rem)` | `leading-[0.92]`, tracking `-0.02em` |
| Section title | `font-display` | Cormorant Garamond | `text-4xl` → `sm:text-5xl` | `leading-none` |
| Subhead | `font-display` | Cormorant Garamond | `text-xl` → `text-3xl` | `leading-tight` |
| Body | `font-sans` | Inter | `text-sm` → `text-lg` | `font-light`, `leading-relaxed` |
| Intro | `font-sans` | Inter | `text-[1.0625rem]` | `leading-8` |
| Label | `font-sans` | Inter | `text-[10px]` or `text-[11px]` | Uppercase, tracking `0.14em`–`0.26em` |
| Meta | `font-sans` | Inter | `text-[11px]` | Secondary color |

Loaded from Google Fonts in `index.html` with `preconnect`; do not re-add a CSS
`@import`.

Minimum label size is **10px**. The previous 9px labels were raised for
readability.

## Spacing and layout

- Container: `mx-auto w-full max-w-7xl` (80rem).
- Horizontal padding: `px-6` mobile, `md:px-10` desktop.
- Section rhythm: `py-20` mobile, `md:py-28` desktop.
- Section heading: `mb-10 border-t border-border/70 pt-6`, `sm:mb-14 sm:pt-7`.
- Contact section adds `pb-36` on mobile so the fixed chat launcher cannot cover
  the submit button.
- Anchor offset: `section[id] { scroll-margin-top: 4.5rem; }`.
- Common stacks: `gap-3`, `gap-4`, `gap-6`, `gap-8`, `gap-12`, `gap-16`, `gap-20`.

## Borders, radii, shadows

- The editorial identity is square. Cards and controls use a 1px border, not a
  large radius.
- Border opacity is usually `/70`; decorative rules use `/50` or `/60`.
- `--radius: 0.5rem` drives shadcn controls only. Portfolio cards stay square.
- Card shadow: `0_32px_80px_-52px_rgba(0,0,0,0.9)`.
- Launcher shadow: `0_18px_44px_-24px_rgba(0,0,0,0.9)`.
- Do not add a blur or glow that competes with the violet background.

## Motion

| Purpose | Duration | Easing |
| --- | --- | --- |
| Hover / color | 150–300ms | default ease |
| Reveal | 450–700ms | `cubic-bezier(0.22, 1, 0.36, 1)` |
| Dialog / drawer | 200–550ms | spring `stiffness 240–260`, `damping 28` |
| Theme switch | 640ms | `cubic-bezier(0.4, 0, 0.2, 1)` |
| Section heading rule | 900ms | same editorial ease |

### Theme switch

- `useTheme()` sets `--theme-x`, `--theme-y`, and `--theme-r` on `<html>` from
  the toggle button's viewport position, then commits the theme inside
  `document.startViewTransition`.
- `index.css` keeps the old snapshot static and reveals the new one with
  `clip-path: circle()`. The circle grows from the button to the farthest
  viewport corner.
- `ShaderBackground` keeps both palettes mounted and CSS hides the inactive
  layers, so the transition callback only flips the theme class. Never force a
  React render before the new snapshot; it freezes the old frame.
- React state for theme-dependent widgets is published with `startTransition`
  after the reveal finishes. Recoloring the GitHub calendar and 3D scene must
  not compete with the circle for main-thread frames.
- The toggle itself reads `useAppliedTheme()`, which tracks the theme class
  through `useSyncExternalStore`. Its icon, label and `aria-pressed` flip the
  moment the class changes, without re-rendering any heavy section.
- Browsers without View Transitions and visitors with
  `prefers-reduced-motion: reduce` switch instantly.

- Every animated component checks `useReducedMotion()`.
- `index.css` also neutralizes animations under
  `prefers-reduced-motion: reduce`.
- Smooth scrolling is disabled in that mode.
- Do not animate layout properties; animate `opacity`, `transform`, `x`, `y`,
  `scale`, and `rotate`.

## Z-index scale

| Layer | Value | Examples |
| --- | --- | --- |
| Background | `z-0` | `ShaderBackground` |
| Content | `z-10` | `<main>` |
| Sticky header | `z-40` | `TopBar` |
| Floating companion | `z-50` | `ChatWidget` |
| Modal dialog | `z-[60]` | `ProjectDetailModal` |
| Paper grain | `z-90` | `body::after` |
| Skip link | `z-[100]` | `App` |

Use these values. Do not introduce `z-[9999]`.

## Component recipes

### Section shell

```tsx
<section id="example" className="relative border-t border-border/50 px-6 py-20 md:px-10 md:py-28">
  <div className="mx-auto w-full max-w-7xl">
    <SectionHeading title="Example">
      <p>One supporting sentence.</p>
    </SectionHeading>
    {/* content */}
  </div>
</section>
```

Alternating sections add `bg-bg-dark/35`.

### Section heading

`SectionHeading` owns the hairline, display title, and animated rule. Do not
recreate it per section. Pass supporting copy as children.

### Ledger card / band

- Square border: `border border-border/70`.
- Optional subtle fill: `bg-bg-card/40`.
- Labels: `text-[10px] uppercase tracking-[0.2em] text-text-secondary`.
- Titles: `font-display`.
- Links: `text-primary-soft hover:text-text-primary` with a visible focus ring.

### Form field

- Border: `border-border/70`.
- Focus: `focus:border-primary-soft focus:ring-2 focus:ring-primary-soft/70`.
- Invalid: `border-red-400/70 focus:ring-red-400/70` plus `aria-invalid`.
- Label: 10px uppercase.
- Error: `text-xs text-red-400`, linked with `aria-describedby`.
- Failed submit: focus a `role="alert"` summary at the top of the form.

### Dialog

- `role="dialog"`, `aria-modal="true"`, `aria-labelledby`.
- Focus moves to the close button on open and returns to the trigger on close.
- Tab is trapped inside the panel.
- Escape and backdrop click close.
- Background scroll is locked.

### Chat

- Launcher: 76px plate, `aria-expanded`, `aria-controls`, `aria-haspopup`.
- Panel: `role="dialog"`, labelled, mobile drawer under 640px.
- New assistant replies are mirrored into a visually hidden
  `aria-live="polite"` region.
- Closing returns focus to the launcher; mobile open locks page scroll.
- Header subtitle stays short enough to avoid truncation.

### Carousel

- Region has `aria-roledescription="carousel"` and an accessible label.
- Arrow keys move between slides and prevent page scroll.
- Pagination targets are at least 24×24 CSS px even though the visible mark is a
  hairline.
- The active slide is announced through an `aria-live` status line.

## Content rules

- All public facts come from `shared/portfolio.ts`. Do not invent credentials,
  testimonials, dates, or employment history.
- The **Now** section derives the current project, focus, and availability from
  that file.
- Keep visible copy in sync with the same file so Jamelet cannot contradict the
  page.

## Known gaps

1. `ShaderBackground` still contains hardcoded hex and `rgba()` values.
2. Minimalist status colors use several `!important` overrides.
3. shadcn HSL tokens and portfolio hex tokens use different formats.
4. Component-level tokens (button, card, field) are not defined yet.
5. No 1200×630 Open Graph image is committed.
6. `interntrack-mobile-banner.png` is ~700 KB and not yet converted to WebP.
7. `TechBrain` is a ~950 KB lazy chunk. It is deferred until near viewport, so
   the first paint is unaffected.
8. Z-index uses a documented scale but two layers remain arbitrary values.

Address these incrementally; do not restyle the whole site to fix them.
