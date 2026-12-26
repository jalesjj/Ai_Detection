---
name: neobrutalism-ui
description: >-
  Playful Rounded Neo-Brutalism UI/UX design system for the AiDetector frontend
  based on the user's Neo-Brutalism references. Use this skill whenever creating,
  redesigning, or styling any Vue component, page, modal, card, button, chart,
  or layout in the AiDetector frontend.
---

# Playful Rounded Neo-Brutalism Design System (AiDetector)

Follow this design system strictly whenever building or updating UI/CSS in `Frontend/`.
The style is **Color-Flooded Playful Rounded Neo-Brutalism**:
- **Pitch Black (`#000000`)** with no fear for all strokes (`2px solid #000000`) and **100% opacity hard offset shadows (`4px 6px 0px #000000`, blur = 0)**.
- **No Gradients** anywhere — every surface is a distinct, solid color.
- **Full-bleed vibrant & vintage pastel backgrounds** (never plain white or light gray page canvases).
- **Color-on-color stacked cards** with generous rounded corners (`24px`–`28px`), pill-shaped controls (`999px`), and **bold sans-serif display typography (`Lexend Mega` + `Public Sans`)**.

> **THE GOLDEN ANTI-WHITE RULE:**
> **NEVER** use `#FFFFFF` or off-white (`#FFFDF5`, `#F9FAFB`) for page backgrounds, main cards, headers, or content wrappers!
> White must occupy **less than 10% of the screen**, reserved ONLY for:
> 1. Unselected filter/tab pills (`All`, `Month`, `Total sales`)
> 2. Active tab pill inside the dark `#000000` / `#1E1E1E` navigation dock
> 3. Small circular icon buttons
> 4. Empty chart/progress bar tracks
> 5. Text on dark (`#1E1E1E` / `#000000`) buttons
> 6. Long-form `<textarea>` interior for readability (nested inside a colored card wrapper).

---

## 1. Color Palette (CSS Variables / Tokens)

Always use solid colors — **NEVER gradients**:

### Pitch Black & Dark Controls
- `--nb-ink`: `#000000` — Pitch black for all text, borders (`2px solid #000000`), and 100% opacity hard shadows
- `--nb-dark`: `#1E1E1E` — Primary full-width CTA buttons, dark navigation dock, dark metric pill badges
- `--nb-dark-muted`: `#404040` — Inactive pills inside the dark dock
- `--nb-white`: `#FFFFFF` — Strictly limited to unselected pills, active dock pill, chart tracks, small icon buttons, and text on `--nb-dark`

### Vibrant & Vintage Pastel Surfaces (Color-on-Color System)
- `--nb-peach`: `#FFDB58` / `#F8D6B3` — Warm Neo Yellow/Peach canvas (Home / Detector) & metric cards
- `--nb-lime`: `#BAFCA2` / `#90EE90` — Vibrant Mint/Lime canvas (History / Results) & Human-Written status
- `--nb-pink`: `#FFB2EF` — Bubblegum Pink canvas (Landing / Guest / Admin / Auth) & secondary cards
- `--nb-purple`: `#A388EE` / `#C4A1FF` — Periwinkle Purple header, primary chart/result wrapper
- `--nb-coral`: `#FF7A5C` / `#FF6B6B` — AI-Generated status, highlighted chart bar, delete/alert accent
- `--nb-sky`: `#87CEEB` / `#69D2E7` — Neutral chart bar fill, info badge
- `--nb-yellow`: `#FDFD96` / `#F4D738` — Highlight badges, tags, active tabs

---

## 2. Typography

Import Google Fonts in `Frontend/public/index.html`:
**`Lexend Mega`** (weights `700`, `800`) for bold, wide display headings and **`Public Sans`** (weights `500`, `600`, `700`, `800`) for body text, buttons, and UI controls.

- **Display / Page Titles (`h1`)**: `'Lexend Mega', 'Public Sans', sans-serif`, `font-weight: 800`, `letter-spacing: -0.04em`, `line-height: 1.05`, `color: #000000`.
- **Card Headings (`h2`, `h3`)**: `'Lexend Mega', 'Public Sans', sans-serif`, `font-weight: 700`, `letter-spacing: -0.03em`, `color: #000000`.
- **Body & Controls**: `'Public Sans', sans-serif`, `font-weight: 600`, `color: #000000`.
- **Numbers / Percentages**: Always apply `font-variant-numeric: tabular-nums;` and `font-weight: 800`.

---

## 3. Borders, Hard Shadows & Radius (Core Rules)

1. **Pitch Black Outlines**: Every card, button, tab, input, badge, modal, and progress bar MUST use `border: 2px solid #000000;`.
2. **Hard Offset Drop Shadows (X=4, Y=6, Blur=0, Opacity=100%)**:
   - **NEVER** use blurry shadows (`rgba(...)`).
   - **Cards, Modals & Containers**: `box-shadow: 4px 6px 0px #000000;`
   - **Buttons, Pills, Badges & Inputs**: `box-shadow: 3px 4px 0px #000000;`
   - **Hover State (Buttons/Pills)**: `transform: translate(-1px, -1px); box-shadow: 4px 5px 0px #000000;`
   - **Active/Pressed State**: `transform: translate(3px, 4px); box-shadow: 0px 0px 0px #000000;`
3. **Generous Rounded Corners**:
   - Major cards & modals: `border-radius: 28px;`
   - Sub-cards / dropzone / textareas: `border-radius: 20px;`
   - Buttons, tabs, filter pills, badges, progress bars, header bar: `border-radius: 999px;`
   - Circular icon buttons: `border-radius: 50%;`

---

## 4. Responsive Rules (Laptop & Mobile)

- Always keep `.main-content` filling the viewport cleanly (`width: calc(100vw - 260px);` on desktop, `width: 100%; margin-left: 0;` on `<= 768px`) with the full-bleed pastel canvas color extending edge-to-edge.
- Grids (`.model-grid`, `.models-grid`, `.fitur-grid`) collapse cleanly to `1fr` or `repeat(2, 1fr)` on mobile (`<= 768px`) without horizontal overflow.
- On mobile (`<= 768px`), keep card shadows crisp at `3px 4px 0px #000000` so cards never clip at screen edges.
