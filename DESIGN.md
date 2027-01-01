---
name: Открытка
description: A night on a snowy fjord where the aurora answers every touch.
colors:
  night: "#09142a"
  violet-deep: "#1e2256"
  polar-black: "#02050f"
  halo-ink: "#030816"
  aurora-green: "#5cf2a8"
  aurora-violet: "#a46cff"
  ice: "#cde3ee"
  frost: "#f3faff"
  frost-shade: "#cfe6f2"
  frost-mint: "#9fe8cf"
  amber: "#f2a838"
  amber-light: "#ffd27a"
  amber-deep: "#ec8b24"
  amber-ink: "#421b08"
  night-glass: "rgb(9 20 42 / 85%)"
typography:
  display:
    fontFamily: "Akt, system-ui, sans-serif"
    fontSize: "110px"
    fontWeight: 600
    lineHeight: 1.25
  headline:
    fontFamily: "Akt, system-ui, sans-serif"
    fontSize: "48px"
    fontWeight: 600
    lineHeight: 1.15
  title:
    fontFamily: "Akt, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 500
    lineHeight: 1.2
  body:
    fontFamily: "Akt, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 500
    lineHeight: 1.55
  prediction:
    fontFamily: "Akt, system-ui, sans-serif"
    fontSize: "23px"
    fontWeight: 500
    lineHeight: 1.3
  button:
    fontFamily: "Akt, system-ui, sans-serif"
    fontSize: "21px"
    fontWeight: 600
    lineHeight: 1.1
  digit:
    fontFamily: "Akt, system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 600
    fontFeature: "\"tnum\""
rounded:
  sm: "12px"
  md: "14px"
  lg: "16px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "14px"
  md: "16px"
  lg: "20px"
components:
  button-primary:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.amber-ink}"
    typography: "{typography.button}"
    rounded: "{rounded.lg}"
    height: "56px"
    padding: "0 30px"
  button-help:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.amber-ink}"
    rounded: "{rounded.pill}"
    size: "44px"
  chip-filling:
    backgroundColor: "{colors.night-glass}"
    textColor: "{colors.ice}"
    rounded: "{rounded.pill}"
    height: "44px"
    padding: "0 12px"
  chip-filling-selected:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.amber-ink}"
  tray-item:
    backgroundColor: "{colors.night-glass}"
    rounded: "{rounded.md}"
    size: "58px"
    padding: "8px"
  card-back:
    backgroundColor: "{colors.violet-deep}"
    textColor: "{colors.amber}"
    rounded: "{rounded.lg}"
    width: "320px"
    height: "160px"
  card-face:
    backgroundColor: "{colors.frost}"
    textColor: "{colors.night}"
    typography: "{typography.prediction}"
    rounded: "{rounded.lg}"
    padding: "16px"
  panel-letter:
    backgroundColor: "rgb(8 17 38 / 88%)"
    textColor: "{colors.ice}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "20px 22px"
---

# Design System: Открытка

## Overview

**Creative North Star: "The Answering Sky"**

A night on a frozen fjord. The landscape, the black ice and the gift are painted raster plates; over the painted sky a canvas aurora moves and answers every touch with a bright fold that ripples above the finger. When the player needs help, the lights lean towards the next thing to do.

The world is deep polar blue, lit green and violet from the sky. Warmth is rare and purposeful: amber controls, a golden trace on the ice, drifting sparks that stand in for fireflies. Interactive objects are crisp SVG and CSS placed into the painted scene, lit by the same sky.

**Key Characteristics:**
- Painted plates for scenery, canvas for living light, SVG/CSS for anything touched.
- One rounded humanist sans in two weights.
- Depth from glow, soft shadow and reflections on ice.
- One screen per stage, no page scroll, no chrome.

## Colors

A cold, deep night with two sky lights and one warm family.

### Primary
- **Amber** (#f2a838): controls and their borders, drum arrows, the lock shackle, text selection.
- **Amber Light** (#ffd27a): rim of amber buttons, the lock body and card sides.
- **Amber Deep** (#ec8b24): dark end of the button gradient.
- **Amber Ink** (#421b08): text on amber.

The primary button fill is a 165° gradient: `#fbbf4a`, Amber at 45%, Amber Deep.

### Secondary
- **Aurora Green** (#5cf2a8) and **Aurora Violet** (#a46cff): the sky ribbons, the rim light on balloons (green left, violet right), fireworks. They are light, not surface fills.

### Neutral
- **Polar Night** (#09142a): page ground, browser theme color, text on frost.
- **Violet Deep** (#1e2256): middle of the card-back gradient (`#1c3f70`, Violet Deep, Polar Night).
- **Ice** (#cde3ee): all text on the night, focus ring, constellation lines on card backs.
- **Frost** (#f3faff) to **Frost Shade** (#cfe6f2), edged with **Frost Mint** (#9fe8cf): the turned card face, the only light surface.
- **Night Glass** (rgb(9 20 42 / 85%)): fill of chips and tray; the lock uses the same color at 92%, the letter a close rgb(8 17 38 / 88%).
- **Halo Ink** (#030816) and **Polar Black** (#02050f): text halos, and the layer that dims the landscape (0.45 candles lit, 0.96 blown out, 0.62 finale).

### Named Rules
**The Warm Means Touch Rule.** Among interface shapes, a warm fill or warm border says "touch me": buttons, chips, tray, card backs, balloons, candles. Warm light that is not a control (the bow, the trace, sparks, bursts) stays soft or painted.

## Typography

**Font:** Akt (self-hosted woff2; Cyrillic, Latin, Latin Extended), falling back to system-ui. Rounded and friendly; used at weights 500 and 600 only.

Sizes in the tokens are measured at a 390×760 portrait screen and scale with `--k` (see Layout).

### Hierarchy
- **Display** (600, fitted to its box, 110px ceiling, 1.25): the finale greeting written by stars, `#eaf6ff` with a dark halo and a thin cool glow.
- **Headline** (600, 48px, 1.15, balanced): the phrase gathered from the balloon words.
- **Title** (500, 30px, 1.2, balanced): the stage prompt. The entry headline is the same role, sized to the comp frame (46 of 1280 units).
- **Prediction** (500, 23px, 1.3): card faces.
- **Body** (500, 19px with a 16px floor, 1.55, pretty wrap): the letter.
- **Button** (600, 17–21px; the entry button is 53 comp units): control labels.
- **Digit** (600, 34px, tabular): date drums.

### Named Rules
**The Halo Rule.** Text that sits directly on the sky or ice carries a soft Halo Ink shadow (`0 2px 14px rgb(3 8 22 / 95%)` for prompts).

## Layout

Full viewport (`100dvh`), never scrolling; only the letter scrolls inside its panel. Portrait is primary.

- **Stage unit** `--k`: `min(100vw / 390, 100dvh / 760)`. Stage UI is sized in multiples of it, with pixel floors on text and most touch targets (44px).
- **Comp unit** `--u`: `100dvh / 1280`. The entry scene is a 720×1280 frame centred over the backdrop, with percentage boxes taken from the approved comp.
- **Horizon:** `object-position: 50% 35%` holds it at 35% of any viewport.
- **Safe areas:** prompts start at the larger of 10% or the top inset plus 16px; stages with controls reserve the bottom inset plus 72px for the help button.
- **Landscape and desktop** (`min-aspect-ratio: 4/5`): `--k` is capped at 1.6px; the scene fills the width, cards go in a row, cake and finale split into two columns, help moves to a corner.
- **Spacing:** 8px between sibling controls, 14px between control rows, 16px padding, 20px between cards, all scaled by `--k`.

## Elevation & Depth

Depth comes from the painted scene, from light and from reflections. UI shadows are soft and downward or are glows; values below are at 390×760.

### Shadow Vocabulary
- **Amber Glow** (`0 2px 17px rgb(242 168 56 / 55%), inset 0 0 8px rgb(255 222 150 / 55%)`): primary buttons.
- **Lock Lift** (`0 10px 30px rgb(0 0 0 / 45%)`): the lock body.
- **Card Lift** (`0 10px 24px rgb(0 0 0 / 42%)`): cards; the back adds `inset 0 0 22px rgb(205 227 238 / 45%)` frost.
- **Hint Pulse** (`drop-shadow` from `0 0 2px` to `0 0 18px`, warm, 1.5s alternate): the next thing to touch.
- **Candle Glow** (`drop-shadow(0 0 14px rgb(255 170 60 / 70%))`): lit candles.

### Named Rules
**The Mirror Ice Rule.** Things standing free over the open ice (the gift, the balloons, fireworks) are mirrored in it, dimmer and broken or squashed. Panels hide the reflections behind them.

## Shapes

Soft and rounded. Cards, lock and letter use 16px; tray 14px; drum windows 12px; filling chips are pills; the help button is a circle. Interactive surfaces have a 2px amber or amber-light border; the letter, which is for reading, has a 1px ice border at 30%. Card backs carry frost ferns in the four corners and a small constellation around a star.

## Components

### Buttons
Warm, glowing, unmistakable.
- **Primary** (`.button-amber`): amber gradient, 2px Amber Light border, Amber Glow, Amber Ink label. Active: `brightness(1.1)`. No hover state.
- **Help** (`.help`): the primary as a 44px circle with a lightbulb icon and no text label (accessible name «Помочь»); appears 6s after the hint, which itself appears after 6s idle.
- **Focus** (all buttons and fields): `3px solid` Ice, 4px offset.

### Chips and tray
- **Filling chip:** Night Glass pill with amber border and a round color swatch; pressed state fills with Amber and switches to Amber Ink.
- **Tray item:** 58px square (44px floor), Night Glass, amber border, draggable. Disabled: ice border at 30%, 45% opacity.

### Cards
- **Back:** blue-violet gradient, frost, constellation and amber star.
- **Face:** frost gradient with a mint border and Polar Night text.
- **Flip:** 0.75s `cubic-bezier(0.22, 1, 0.36, 1)`; under reduced motion the face fades in without turning.

### Date lock (signature)
An amber shackle over a Night Glass body with two number drums. Each drum is a dark window with a translucent amber middle band, amber chevrons above and below, and a caption. It drags, flicks, taps and takes arrow keys.

### Letter panel
Night glass, 1px ice border, up to 440 units wide, selectable and scrollable.

### Painted and living layers
- **Plates:** backdrop, gift and golden trace are raster images; box parts are clipped from the one gift plate.
- **Aurora:** two soft ribbons on a low-resolution canvas at 30fps, `screen` blended. Reduced motion slows it and turns the touch answer into a gentle in-place brightening.
- **Particles:** additive round glows for sparks, bursts, fireworks and the gathering title; grey smoke is the one non-additive effect.

## Do's and Don'ts

### Do:
- **Do** give anything tappable the amber fill, an amber border or a warm object shape.
- **Do** set text in Akt 500 or 600, in Ice on the night and Polar Night on frost.
- **Do** size stage UI with `--k` and keep pixel floors for text and touch targets.
- **Do** put long reading on a night glass panel.
- **Do** give every movement a reduced-motion form that fades or brightens and keeps the story whole.

### Don't:
- **Don't** use the amber button gradient on something that cannot be tapped.
- **Don't** set bare text on the sky or ice without a halo.
- **Don't** redraw the landscape or the gift as flat vector; they are painted plates.
- **Don't** freeze the aurora into wallpaper; it moves and answers touch.
- **Don't** add a second warm accent hue for controls.
