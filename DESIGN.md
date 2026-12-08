# Developer AI Stack — Design System

The single source of truth for how this product looks and moves. Inspired by
GradientDeck's DESIGN.md discipline, Sanzo Wada colour pairs (via
colors.elwyn.co), and Matt Pocock's "deep module" rule: `src/app/globals.css`
is the module — components consume a small interface (`.btn`, `.chip`,
`.panel`, `.field`, `.paper-card`, `.squish`) and never invent one-off
button/card styles.

## Character

**Professional funky.** Editorial warm paper, ink outlines, hard offset
shadows, springy presses — governed by restraint. One accent per surface.
Rotation ≤ 1° except deliberate stickers. If an element can't explain which
rule it follows, it doesn't ship.

## Colour

Deepened Sanzo Wada pairs — saturated hues are the surface story, deepened
siblings carry text so contrast holds at AA.

| Token      | Hex       | Source pair (Elwyn #)        | Role                          |
| ---------- | --------- | ---------------------------- | ----------------------------- |
| paper      | `#faf6ee` | Sulphur Yellow `#f5ecc2` tint| Page ground                   |
| surface    | `#fffdf8` | —                            | Cards, panels, fields         |
| ink        | `#171410` | Black `#111314` warmed       | Text, borders, ticker, footer |
| primary    | `#c2410c` | English Red `#d96629` deepened | Actions, rules, focus      |
| signal     | `#247a47` | Diamine Green `#1a7444` lifted | Verified / positive        |
| violet     | `#4f4086` | Violet `#4f4086` (42)        | Category accent family        |
| sky        | `#007190` | Antwerp Blue `#007190` (106) | Category accent family        |
| coral      | `#c2255c` | Carmine-family deepened      | Danger-adjacent accents       |
| lime       | `#d8ff3e` | Yellow Green energy          | Stickers only — brand "AI", selection, copied state, footer CTA |

Rules:

- Colour on **fills and rules**, never gradient text.
- Gradients exist only as the soft hero mesh (`.hero-wash`: Grenadine
  `#f48067`, Yellow Orange `#f99d1b`, Cerulian `#0093a5`, Dull Blue Violet
  `#80719e` at 10–22% over paper) and the slow spectrum rule.
- Every category owns a primary + companion pair; the same pair must mean
  the same layer everywhere it appears.
- Dark surfaces: ink `#171410` with cream `#faf6ee` text and muted
  `#b3ab97` secondary — used only for the ticker strip and footer.

## Typography

| Role    | Face              | Notes                                        |
| ------- | ----------------- | -------------------------------------------- |
| Display | Bricolage Grotesque | Uppercase, 800, lh 0.92, tracking −0.035em |
| Body    | Inter             | 400/600, relaxed leading                     |
| Label   | JetBrains Mono    | Uppercase, tracking 0.14em, 0.6875rem        |

## Shape, border, shadow

- Radii: buttons/pills `999px`, cards/panels `18px`, fields/tiles `12–14px`.
- Borders: `2px` ink or line-strong on interactive elements; `1px` only
  inside dense data tables.
- Shadows: hard offset only — `2–6px` solid, in ink or the element's accent.
  Soft shadows are reserved for large page panels (stack preview, dialogs).
- Pressed state: the hard shadow collapses to `1px` and the element squishes
  (`scale(0.96)`) — the tactile contract for every pressable.

## Motion

- One easing everywhere: `--bounce: cubic-bezier(0.34, 1.56, 0.64, 1)` —
  springy overshoot, never bouncy-looping.
- Hover: lift 2–5px + tilt ≤ 0.6° + shadow grows. Active: squish.
  Entrance: `pop-in` (420ms) on cards/menus only — never on page load paint
  of text blocks.
- Ambient motion is rationed: marquee ticker, spectrum drift, one floating
  sticker in the hero. Everything else is user-triggered.
- `prefers-reduced-motion`: all transforms, tilts and ambient animation off;
  hovers become colour/shadow only.

## Signature elements

- **Sticker**: pill or tile, 2px ink border, hard accent shadow, tilt −3°…1°.
  Used for: live-index badge, "+verified" hero sticker, stat cards, footer CTA.
- **Category rule**: solid 4px accent bar — the publication's running head.
- **Ink ticker**: black marquee strip under the hero; cream type, accent dots.
- **Trust pill**: bordered pill, tone-tinted — verified state must be scannable
  at arm's length on every tool card.

## Don'ts

- No purple-blue gradient headings, glassmorphism, or blurred colour blobs
  behind body text.
- No random rotations on body copy, form labels, or data.
- No new hex values outside this file — add the token here first, with its
  Sanzo source, then use it.
- No emoji or decorative icons in place of labels on interactive elements.
