# Billfinch: design system

A concept site for a fictional GST invoicing product. The theme is **precise and calm**: a dark navy frame
with a faint grid, white paper cards for anything you read or fill in, and one bright lime accent for the
action that matters and for what Billfinch does for you (highlights, the PAID stamp, checks).

This direction was set from the brief alone, not from a study of real sites.

## Color: three colors only

| Token | Value | Role |
|---|---|---|
| `--navy` | `#0B1424` | Text, the nav, dark sections, primary buttons, the overdue status |
| `--paper` | `#F5F7FA` | Page background, text on navy |
| `--lime` | `#C8F03C` | Accent: the main call to action, highlights, the notice bar, focus rings, the PAID stamp |

Derived: `--white` (paper at full brightness: cards, the chart surface), `--paper-200` and `--paper-300`
(borders, quiet fills), `--navy-700` and `--navy-800` (hover, panels on navy), navy at 74% and 60% (secondary
text), `--lime-200` (tint for chips and the tax line), `--lime-ink` `#4C6600` (lime as small text, 6.1:1 on paper).

Rule: no fourth hue. Errors are shown with a navy outline, a navy "!" badge and words, not with red.

## Charts

| Role | Value | Use |
|---|---|---|
| `--series-1` | `#34509A` (navy tint) | Invoiced |
| `--series-2` | `#6F9A00` (lime shade) | Collected |
| `--age-1` to `--age-4` | `#97A7D0`, `#6E83BC`, `#4A62A6`, `#273F86` | Days past due, light to dark (ordered) |

The series pair passes the palette validator on white: lightness band, chroma floor, colour-blind separation
(ΔE 30.9) and 3:1 contrast. The ordered ramp is one hue with even steps. Marks: columns and bars at most 24px
thick with 4px rounded data ends, 2px gaps, solid hairline grid; values and labels in text colors, never in
the series colors. Every chart has a legend or row labels, a tooltip on hover and focus, and a table view.

## Typography

- **Geist** 400 to 650, tight tracking on headings: everything you read.
- **Geist Mono**: invoice numbers, GSTINs, amounts in tables, kickers and small labels.

Sizes: h1 clamp(2.6rem, 5.6vw, 4.7rem), h2 clamp(2rem, 3.8vw, 3rem), h3 1.2rem, lead 1.18rem, body 1.06rem.
Tabular figures only in columns of numbers.

## Spacing and shape

8px scale; sections clamp(64px, 8vw, 112px) apart; content width 1200px. Radius 14px for cards, 9 to 10px for
inputs and buttons, 6px for the invoice paper. One soft shadow for raised paper; borders are 1px navy at 12%.

## Components

Buttons (navy, lime, outlined), segmented toggles, inputs with a lime focus ring, hints that say what is wrong,
the invoice paper, plan cards, a comparison table, stat tiles, a hero figure, status chips, a reminder sheet
that traps focus, toasts.

## Imagery

No photos and no customer logos. The product is shown by working UI: the self-filling invoice, the builder and
the dashboard. Icons are 2px line icons on a 24px grid.
