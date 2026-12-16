# Design System

## Direction

A premium **white + deep engineering-green** identity rooted in agricultural machinery: calm cream surfaces, dark forest-green anchors, brass accents, editorial serif display type and clean sans-serif UI text. The same language carries through the customer site and the admin dashboard.

## Colour tokens

Defined in `frontend/src/app/globals.css` with Tailwind CSS v4 `@theme`:

| Token family | Usage | Key values |
|---|---|---|
| `forest-50…950` | Brand green; headings, buttons, dark sections, footer | `forest-950 #07231a`, `forest-900 #0d3025`, `forest-700 #1f503d`, `forest-50 #f1f7f2` |
| `leaf-50…900` | Secondary natural green for highlights/badges | `leaf-500 #5c8c47`, `leaf-100 #e5efdf` |
| `cream-50…300` | Page and card surfaces | `cream-50 #fbfbf8`, `cream-100 #f6f7f2`, `cream-200 #eef0e8`, `cream-300 #e2e6da` |
| `ink-900/700/500/400` | Body copy hierarchy on light surfaces | `ink-900 #12201a`, `ink-500 #5a6b62` |
| `brass-300…600` | Fine accents, eyebrow rules, numbered markers | `brass-500 #a89668`, `brass-300 #d8cba9` |

Semantic usage:

- Primary buttons: `forest-900` background, white text; hover `forest-700`.
- Outline buttons: `forest-950` text with `forest-900/15` border on cream.
- Dark sections: `forest-950` with warm off-white text and brass accents.
- Success: leaf-tinted check badge; admin status chips encode `new / contacted / quoted / closed`.

## Typography

Fonts loaded through `next/font/google` (`frontend/src/lib/fonts.ts`), display `swap`, self-hosted by Next.js at build:

- **Display:** Fraunces (elegant serif) — headings, with Noto Sans Devanagari / Noto Sans Kannada fallbacks so Marathi and Kannada headings keep weight and legibility.
- **Body/UI:** Manrope — body, labels, navigation; Noto Sans Devanagari (mr) and Noto Sans Kannada (kn) are included in the sans stack.
- Marathi/Kannada body text receives a slightly taller line-height (`1.75`) via `html[lang="mr"] body` / `html[lang="kn"] body`.
- Headings use `text-wrap: balance` and restrained negative letter spacing.

## Spacing, layout and surfaces

- Page container: consistent horizontal padding (`px-5`/`px-8`) with max-width wrappers; generous vertical section rhythm.
- Cards: white/cream backgrounds, thin `forest-900/10` borders, rounded corners (`rounded-2xl`/`rounded-3xl`), soft low-opacity shadows (`--shadow-soft`, `--shadow-card`).
- Dark feature sections alternate with light sections for rhythm (e.g. home featured machinery showcase, footer).
- Radii are modest and consistent; imagery uses 4:3 / 16:9 / portrait crops via `object-cover`.

## Components

Shared primitives:

- `components/ui.tsx` — `ButtonLink`, `SectionHeading`, `Breadcrumbs`, `PageHero`.
- `components/logo.tsx` — square monogram + wordmark (“Sangram / AUTOMOBILES · AGRO ENGINEERING”).
- `components/header.tsx` — sticky top bar (address, phone, Instagram), desktop nav, mobile menu, language switcher, quote CTA.
- `components/footer.tsx` — dark footer with explore/product/contact columns, social links, legal links, locale admin link.
- `components/product-card.tsx`, `products-explorer.tsx` — client-side search + category filter with live result count.
- `components/product-gallery.tsx`, `gallery-grid.tsx`, `lightbox.tsx` — thumbnail switching, filters, keyboard-accessible lightbox (Esc/←/→, focus handling, body scroll lock).
- `components/reveal.tsx` — Framer Motion scroll-reveal wrapper (respects reduced motion).
- `components/enquiry-form.tsx` — validated enquiry form with success state and WhatsApp continuation.
- `components/three/` — lazy 3D viewer and procedural trolley scene.
- Admin: `admin-login.tsx`, `admin-dashboard.tsx`, `product-manager.tsx`, `enquiry-manager.tsx`, `gallery-manager.tsx` — same palette, tabs, tables/cards, forms, status chips.

## Iconography

Inline SVG set in `components/icons.tsx` (no icon library): phone, WhatsApp, mail, pin, arrow, check, shield, menu/close, globe, Instagram, reset/play/fullscreen, etc. Stroke-based, 1.5 px, inherits colour.

## Motion

- Framer Motion reveals: short fade + rise on scroll (`once`), subtle hover lift on cards/buttons.
- 3D viewer: gentle auto-rotate optional; default respects `prefers-reduced-motion`.
- Smooth scrolling for in-page anchors; disabled motion essentials degrade gracefully.
- Transitions stay short and restrained; no endless decorative loops.

## Accessibility

- Semantic landmarks (`header`, `nav`, `main`, `footer`), single `h1` per page, ordered heading levels.
- Visible focus outlines on interactive controls; skip-to-content friendly structure; buttons and links have discernible names.
- Language switcher links use `aria-current`; mobile menu button has `aria-expanded` / `aria-controls`.
- Lightbox is a dialog (`role="dialog"`, `aria-modal="true"`) with Escape and arrow-key handling and focus return.
- Form controls have explicit `<label>`s, inline error messages linked by `aria-describedby`, and `aria-invalid` where invalid; honeypot field is hidden from assistive tech.
- 3D canvas is supplementary: labelled “conceptual”, with keyboard-accessible reset/auto-rotate/fullscreen buttons, a text description and a static photo fallback when WebGL is missing.
- Decorative sprinkles/backgrounds are `aria-hidden`.
- Colour contrast: dark forest text on cream and white text on forest-950 meet WCAG AA for body text; brass is used only for decorative accents and secondary labels on dark backgrounds.
- `prefers-reduced-motion` is respected by the 3D viewer and motion components.

## Responsive behaviour

- Breakpoints follow Tailwind defaults (`sm 640`, `md 768`, `lg 1024`, `xl 1280`).
- Header collapses to a hamburger + slide-down menu below desktop; language switcher stays accessible.
- Product grids: 1 → 2 → 4 columns; detail pages stack image gallery above details on mobile.
- Tables in admin collapse into stacked cards/rows on small screens; enquiry actions remain reachable.
- Browser QA asserts zero horizontal overflow at 390 px on home, products, product detail and quote pages, and screenshots are captured at desktop, tablet and mobile widths.
