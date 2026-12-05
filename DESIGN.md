# Design — Cafélon v3

Source of truth: `v3/site.css` (tokens on `:root`) and `v3/site.js`. This file records the decisions behind them.

## World

Speckled paper, deep forest green and brand yellow, with sage as the calm third colour. Condensed heavy caps carry every headline; one italic serif word per heading adds warmth; a hand-drawn script makes small asides. Real object cut-outs (coffee bean, silver scissors, drink renders) overlap the type for depth. A thick yellow line threads through the home page.

References that shaped it: beevrac (type rows, objects over letters, drawn line), palmo (loader, calm ground), newmix (speckle), henrietta (giant word behind product, stacked label tags), banhmivietnam (split hero around a disc, anatomy panel), nkora (cream-on-forest illustration strip), mrspringmrsfresh / more-nutrition (green-led colour use).

## Colour

| Token | Hex | Role |
|---|---|---|
| `--paper` | #F5F0E3 | Default ground (with speckle) |
| `--green` | #0F3B2A | Text, primary buttons, outlines |
| `--green-2` | #1D5A3E | Italic accents on light grounds |
| `--forest` | #1C3724 | Dark sections, loader, curtain, footer |
| `--sage` | #B9C9A0 | Salon hero, anatomy panel, closing band |
| `--yellow` | #F2C230 | Thread, tags, secondary buttons, active nav |
| `--butter` | #F4E3A1 | Text on forest |

The café menu walks six categories in the anatomy layout (sage panel, yellow burst, photo disc, drink chips, order ticket); the full price list sits on a rounded paper card that rises over the sage.

## Type

- Display: Archivo variable at `font-stretch: 62%`, weight 900, uppercase, line-height .86. Locked for the home hero ("CAFE + SALON" → "CAFÉLON").
- Accent: Instrument Serif italic, one phrase per heading (e.g. *one door.*, *your* cup).
- Notes: Gochi Hand for scribbled asides only.
- Labels/buttons: Archivo 700–900, tracked uppercase, 12–14px.

## Components

- Buttons: pill, 2px; `btn-green`, `btn-yellow`, `btn-line`; hover lifts and tilts slightly.
- Tags: square-cornered yellow/green stickers, slightly rotated, stacked (henrietta).
- Discs: circular photo with paper ring and green hairline (page heroes, anatomy).
- Cursor: scissors over café content, coffee bean over salon content (`data-cursor`), mouse only.

## Motion

GSAP + ScrollTrigger + Lenis. One authored moment per section: hero rows part and merge, the café | salon split sits on an inset rounded card (golden café #E1A328, forest salon), then a moving yellow wave sweeps across it (it keeps rippling and leans toward the hovered side), café/salon heroes: a spiky turning burst behind the photo disc swells to fill the screen with the next section's colour (sage / forest), the café menu walks six categories, pick-your-pair ticket on home, shelves wipe colour then land the drink, salon cards stack. Page changes slide a forest curtain. All scroll timelines use `fromTo` (safe with `invalidateOnRefresh`); never put CSS `translate`/`rotate` on an element GSAP transforms. Reduced motion gets a static page with working controls.
