# Design system — Tool Atlas

A light-only, data-first catalogue. Warm paper ground, deep navy structure,
burnt orange and teal signals, one display face. The tone is editorial and
confident: oversized headlines, quiet metadata, crisp white cards with a thin
category band. Fun belongs in the palette and the stack diagram, never in the
information.

## Principles

1. **Evidence over decoration.** No starbursts, stamps or stickers. Shapes are
   rectangular, radii are small (6–16px), borders are 1px.
2. **One accent per category.** Category colour appears on a 3px top band, the
   icon tile and the small dot. Body text stays ink.
3. **One type system.** Bricolage Grotesque for display, Inter for body,
   JetBrains Mono for eyebrows and numeric metadata. No serif accents.
4. **Colour is never the only signal.** Chips pair colour with text; active
   states pair colour with a border or inset rule.
5. **Mobile is not a shrunken desktop.** Category tiles become a two-column
   grid, rails snap-scroll, the hero stacks vertically.

## Tokens (`src/app/globals.css`)

| Token | Value | Use |
| --- | --- | --- |
| `--ink` | `#f7f6f2` | Page ground |
| `--surface` | `#ffffff` | Cards, panels, fields |
| `--surface-2` | `#f1efe9` | Quiet fills, table heads |
| `--line` | `#e5e2d9` | Default border |
| `--line-strong` | `#c9c4b6` | Field and control border |
| `--text` | `#111d2b` | Primary text, deep navy |
| `--muted` | `#5c6673` | Secondary text |
| `--primary` | `#c2410c` | Burnt orange, editorial accent |
| `--signal` | `#0f766e` | Teal, positive and open-source |
| `--cta` | `#12354e` | Primary buttons, dark panels |
| `--dark` | `#0d2233` | Footer |
| `--lime` | `#e4f38a` | Footer CTA only |

Category palettes live in `src/data/category-palettes.ts` (Sanzo Wada pairs,
deepened for AA text on white). The primary is the public colour; the companion
tone appears only as a small dot or secondary mark.

## Components (the only public interface)

- `.btn` + `.btn-primary` / `.btn-outline` / `.btn-ghost` / `.btn-danger` / `.btn-lime`
- `.chip` — metadata pill, neutral by default
- `.panel` — grouped surface with a 1px border
- `.field` — inputs and selects
- `.paper-card` — tool card; category band via `.tool-card-head`
- `.category-card` / `.category-tile` — catalogue tiles
- `.segment-card` — explore's pricing / open-source toggles
- `.label` — mono uppercase eyebrow
- `.display-title` — Bricolage display headline
- `.squish` — one-step hover lift for icon buttons

Components must not invent one-off card, button or shadow styles. Add a variant
here instead.

## Layout

- Max width `1440px`, gutters `16px` → `32px` → `48px`.
- Section rhythm `py-14`; cards `gap-3` to `gap-5`.
- Tool cards: 1 col mobile, 2 cols tablet, 3 cols in the explorer.
- Category grid: 2 cols mobile, 3 cols laptop, 4 cols wide, with a full-width
  dark "search all tools" tile closing the grid.
- Sticky header with a 2px spectrum rule only on Dashboard, Stack Builder and
  category pages (enforced by an e2e test).

## Motion

- Hover: `translateY(-1px)` to `-3px`, shadow step, 160–200ms ease-out.
- Entrance: 240ms fade-and-rise; no bounce, no rotation.
- `prefers-reduced-motion` removes transforms, animation and marquee movement.

## Writing

- Sentence case for headings and buttons. Mono uppercase only for eyebrows and
  metadata.
- US spelling for `license`.
- Prefer plain verbs: “Browse”, “Compare”, “Build”, “Search”.
- Every sentence should survive being read aloud.
