# Developer AI Stack — Design System

The single source of truth for how this product looks and moves. Inspired by
GradientDeck's DESIGN.md discipline, Sanzo Wada colour pairs (via
colors.elwyn.co), and Matt Pocock's "deep module" rule: `src/app/globals.css`
is the module — components consume a small interface (`.btn`, `.chip`,
`.panel`, `.field`, `.paper-card`, `.category-card`, `.sticker`, `.squish`)
and never invent one-off button/card styles.

## Character

**Editorial riso playground.** Warm paper, ink outlines, hard offset shadows
and springy presses, colour-blocked like a two-pass risograph print and built
from HackLoop-style printed cards: a solid category band, cream body, square
corners and a chunky offset shadow. Condensed poster headlines, one italic
serif word per headline. Professional first, playful in the details.

Rules that keep it from becoming a toy:

- Ink `#14110d` is the text colour on paper. Cream `#fffdf6` is used only on
  solid accent bands (card heads, category blocks, dark surfaces).
- One accent per surface. Category colour means the same layer everywhere.
- Rotation ≤ 1° on functional UI; only deliberate stickers and the circular
  stamp may tilt or spin.
- If an element can't explain which rule it follows, it doesn't ship.

## Colour

Deepened Sanzo Wada pairs carry text; brighter "riso" inks are fills only.

| Token        | Hex       | Role                                            |
| ------------ | --------- | ----------------------------------------------- |
| paper / ink  | `#f6efdf` | Page ground and card washes                     |
| surface      | `#fffdf6` | Cards, panels, fields                           |
| surface-2    | `#f2e9d5` | Quiet inset bands                               |
| text         | `#14110d` | All type, borders, ticker, footer               |
| muted        | `#5e594d` | Secondary copy                                  |
| primary      | `#c2410c` | Actions, rules, focus, headline accents         |
| signal       | `#1f7a45` | Verified / positive                             |
| lime         | `#d9ff43` | Stickers, "AI" mark, selection, stat blocks     |
| pop-pink     | `#ff7a9c` | Stat blocks, stacked paper, footer ticker       |
| pop-orange   | `#ff6b35` | Starbursts, stamp shadow                        |
| pop-yellow   | `#ffd23f` | Stack-paper layer, stat blocks                  |
| pop-sky      | `#59c9f5` | Stat blocks                                     |
| pop-violet   | `#7b5cff` | Starbursts, ribbon shadows                      |
| pop-teal     | `#00a58c` | Footer ticker marks                             |

Rules:

- Colour on **fills, rules and shapes**, never gradient text. The italic accent
  word is solid `primary` (or the page accent).
- Gradients exist only as the riso mesh (`.hero-stage` / `.hero-accent-wash`)
  and the slow spectrum rule. No glassmorphism, no blurred blobs behind copy.
- Every category owns a primary + companion pair (`category-palettes.ts`); the
  pair must mean the same layer everywhere it appears.
- Dark surfaces: ink with cream text and muted `#b3ab97` secondary — ticker,
  footer, stack-preview title bar only.

## Typography

| Role           | Face                | Notes                                             |
| -------------- | ------------------- | ------------------------------------------------- |
| Poster         | Anton               | Uppercase, 400, lh 0.88, tracking ≈ 0 — H1/section |
| Display        | Bricolage Grotesque | Card titles and functional headings, 700           |
| Accent         | Instrument Serif    | Italic, lowercase — one word per headline         |
| Body           | Inter               | 400/600, relaxed leading                          |
| Label          | JetBrains Mono      | Uppercase, tracking 0.14em, 0.6875rem             |

The poster/serif contrast is the signature: **USE SMARTER / build _better_**.
Never set a whole heading in the serif face, and never use Anton below 20px.

## Shape, border, shadow

- Radii: buttons/cards/panels `4–6px`; chips `3px`; circular dots, stamps and
  the rotating badge stay round. Nothing is a 20px pill except deliberate
  stickers.
- Borders: `2px` ink on cards, panels, buttons, card heads and category blocks;
  `1px` only inside dense data tables.
- Card anatomy (HackLoop): solid category head band with cream type and a cream
  logo tile → cream body → square chips → accent strip at the base. The head is
  darkened 12% so cream type always clears AA.
- Shadows: hard offset only — `2–9px` solid, in ink or the element's accent.
  Soft shadows are reserved for large page panels and dialogs.
- Pressed state: the hard shadow collapses and the element squishes
  (`scale(0.96)`) — the tactile contract for every pressable.

## Motion

- One easing everywhere: `--bounce: cubic-bezier(0.34, 1.56, 0.64, 1)` —
  springy overshoot, never bouncy-looping.
- Hover: lift 2–6px + tilt ≤ 0.6° + shadow grows. Active: squish.
  Entrance: `pop-in` (420ms) on cards/menus only — never on page-load paint
  of text blocks.
- Ambient motion is rationed: category ticker, spectrum drift, the hero's
  floating sticker, one rotating circular stamp, the footer verb ticker.
- `prefers-reduced-motion`: all transforms, tilts, spins and ambient animation
  off; hovers become colour/shadow only.

## Signature elements

- **Sticker**: square-ish tag or tile, 2px ink border, hard colour shadow,
  tilt −3°…1°. Used for: live-index badge, "+verified" hero tag, stat cards,
  footer CTA.
- **Colour-band card**: the HackLoop signature. A solid, slightly darkened
  category band with cream type and a cream logo tile sits on a cream card.
  Hover lifts the whole sheet and throws an accent shadow.
- **Manifesto strip**: a full-bleed acid-lime marquee of the index promise
  directly under the hero. Type only, no decoration.
- **Riso mesh**: warm paper washed with pink/orange/sky/violet at 14–42%,
  always behind content and always soft.
- **Serif accent**: one italic lowercase word in the page accent, with an
  optional hand-cut squiggle underneath.
- **Starburst**: 16-point hand-cut shape; decoration only, 15–80% opacity.
- **Circular stamp**: rotating mono text on a ring with a star centre — used
  once on the homepage hero.
- **Stacked paper**: two offset colour cards behind the hero stack preview;
  they read as printed layers, never as extra content.
- **Category rule**: solid 4–6px accent bar — the publication's running head.
- **Hazard rule**: 10px ink/yellow diagonal tape for construction-site print,
  used as a short divider, never behind text.
- **Ink ticker**: black marquee strip under the hero and in the footer; cream
  type, accent dots/squares.
- **Trust pill**: bordered square tag, tone-tinted — verified state must be
  scannable at arm's length on every tool card.

## Don'ts

- No purple-blue gradient headings, glassmorphism, or blurred colour blobs
  behind body text.
- No random rotations on body copy, form labels, or data.
- No new hex values outside this file — add the token here first, with its
  source, then use it.
- No emoji or decorative icons in place of labels on interactive elements.
