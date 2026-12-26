---
name: neobrutalism-ui
description: >-
  Playful Rounded Neo-Brutalism UI/UX design system for the AiDetector frontend
  based on the user's Pinterest reference. Use this skill whenever creating,
  redesigning, or styling any Vue component, page, modal, card, button, chart,
  or layout in the AiDetector frontend.
---

# Playful Rounded Neo-Brutalism Design System (AiDetector)

Follow this design system strictly whenever building or updating UI/CSS in `frontend/`.
The style is **Playful Rounded Neo-Brutalism**: thick crisp black borders, big rounded corners, pill-shaped interactive controls, hard offset shadows (never blurry shadows), and vibrant pastel candy-colored surfaces with high-contrast black ink.

---

## 1. Color Palette (CSS Variables / Tokens)

Always use these exact hex values:

### Ink & Dark Controls
- `--nb-ink`: `#111111` — Primary text, all borders (`2px solid #111111`), hard shadows
- `--nb-dark`: `#1E1E1E` — Primary CTA buttons (e.g., "Analyze Text", "Login"), dark navigation dock, dark metric badges
- `--nb-muted`: `#4B5563` — Secondary helper text / timestamps (always ensure strong contrast on pastel surfaces)
- `--nb-white`: `#FFFFFF` — Clean card surfaces, unselected pill buttons, active nav pill, text on `--nb-dark`

### Pastel Surfaces & Accents
- `--nb-bg`: `#FFFDF5` — Main desktop canvas background (warm off-white so pastel blocks pop cleanly without eye strain)
- `--nb-purple`: `#A792F5` — Primary highlight container, analytics/chart wrapper, sidebar accent
- `--nb-lime`: `#B5F279` — Human-Written status, active filter pill, positive metric card
- `--nb-coral`: `#FF7E5F` — AI-Generated status, alert/delete accent, highlighted chart bar
- `--nb-peach`: `#FFCA7A` — Warm highlight card, admin badge, input highlight
- `--nb-pink`: `#FFA6E8` — Secondary metric card, playful icon button accent
- `--nb-sky`: `#7EC8E3` — Neutral chart bar fill, info badge
- `--nb-yellow`: `#FBF982` — Small circular icon accents / tags

---

## 2. Typography

Import Google Fonts in `frontend/public/index.html` (or CSS):
`Space Grotesk` (weights `500`, `600`, `700`) and `Archivo Black` (or `Syne` `800`) for bold display headings.

- **Display / Page Titles (`h1`)**: `'Archivo Black', 'Space Grotesk', sans-serif`, `font-weight: 800`, `letter-spacing: -0.02em`, `color: #111111`.
- **Card Headings (`h2`, `h3`)**: `'Space Grotesk', sans-serif`, `font-weight: 700`, `color: #111111`.
- **Body & Controls**: `'Space Grotesk', 'Inter', sans-serif`, `font-weight: 500`, `color: #111111`.
- **Numbers / Percentages**: Always apply `font-variant-numeric: tabular-nums;` and `font-weight: 700`.

---

## 3. Borders, Radius & Shadows (Core Rules)

1. **Thick Crisp Outlines**: Every card, button, tab, input, badge, modal, and progress bar MUST use `border: 2px solid #111111;`.
2. **No Blurry Drop Shadows**: NEVER use soft blurred shadows like `box-shadow: 0 2px 8px rgba(...)`.
   - Use **hard offset shadows** instead:
     - Cards & Modals: `box-shadow: 4px 4px 0px #111111;`
     - Interactive Buttons / Pills: `box-shadow: 2px 2px 0px #111111;`
     - Hover state on buttons: `transform: translate(-1px, -1px); box-shadow: 3px 3px 0px #111111;`
     - Active/pressed state: `transform: translate(2px, 2px); box-shadow: 0px 0px 0px #111111;`
3. **Generous Rounded Corners (Soft Neo-Brutalism)**:
   - Major cards & modals: `border-radius: 24px;`
   - Sub-cards / dropzone / textareas: `border-radius: 18px;`
   - Buttons, tabs, filter pills, badges, progress bars: `border-radius: 999px;`
   - Icon-only buttons: `border-radius: 50%;` (square width/height, e.g. `40px x 40px`).

---

## 4. Component Mapping for AiDetector

### Sidebar (`Sidebar.vue` / `Sidebar.css`)
- Desktop: Dark dock style (`background: #1E1E1E; border-right: 2px solid #111111;`) OR Soft Purple (`#A792F5` with `border-right: 2px solid #111111;`).
- Nav items: Pill-shaped (`border-radius: 999px;`).
- Active nav item: Crisp white pill (`background: #FFFFFF; color: #111111; border: 2px solid #111111; box-shadow: 2px 2px 0 #111111;`) — matching the floating dock in the reference.
- Mobile (`<= 768px`): Horizontal pill dock at the top (`width: 100%; height: auto;`).

### Top Header (`App.vue`)
- Rounded bar (`background: #FFFFFF; border: 2px solid #111111; border-radius: 20px; box-shadow: 4px 4px 0 #111111;`).
- Brand title in bold display font (`#111111`).
- Role badges: `admin` = `#FFCA7A` (peach pill), `publik` = `#B5F279` (lime pill), both with `border: 2px solid #111111; color: #111111;`.
- Login CTA button: Dark pill (`background: #1E1E1E; color: #FFFFFF; border: 2px solid #111111; border-radius: 999px;`).

### Input Card & Dropzone (`Home.vue` / `Home.css`)
- Main input card: `background: #FFCA7A` or `#FFFFFF` with `border: 2px solid #111111; border-radius: 24px; box-shadow: 4px 4px 0 #111111;`.
- Mode tabs (`Text Input` / `Upload File`): Pill buttons (`border: 2px solid #111111; border-radius: 999px;`). Active tab = `#B5F279` (lime) with `#111111` text; inactive = `#FFFFFF`.
- Dropzone: `border: 2px dashed #111111; background: #FFFDF5; border-radius: 20px;`.
- Uploaded file preview cards: Mini rounded cards (`border: 2px solid #111111; border-radius: 16px; box-shadow: 3px 3px 0 #111111; background: #FFFFFF;`).
- Primary Submit Button (`Analyze Text` / `Analyze Files`): Full-width dark pill (`background: #1E1E1E; color: #FFFFFF; border: 2px solid #111111; border-radius: 999px; padding: 14px 20px; font-weight: 700;`) — matching the "Add more" button in the reference.

### Detection Results (`HasilDeteksi`, `Home`, `FiturStilometri`)
- Result wrapper card: `background: #A792F5` (lavender) or `#FFFFFF` with `border: 2px solid #111111; border-radius: 24px; box-shadow: 4px 4px 0 #111111;`.
- Verdict banner:
  - **Human-Written**: `background: #B5F279; color: #111111; border: 2px solid #111111; border-radius: 18px;`
  - **AI-Generated**: `background: #FF7E5F; color: #111111; border: 2px solid #111111; border-radius: 18px;`
- Probability Bar: Pill track (`background: #FFFFFF; border: 2px solid #111111; border-radius: 999px; overflow: hidden;`) with `#B5F279` / `#7EC8E3` (Human) and `#FF7E5F` (AI) fills, separated by a crisp `2px solid #111111` divider.
- Model comparison cards & Writing Style Analysis (`FiturStilometri`) cards: Alternate pastel tints (`#FFCA7A`, `#FFA6E8`, `#B5F279`, `#FFFFFF`) with `border: 2px solid #111111; border-radius: 20px; box-shadow: 3px 3px 0 #111111;`.

### Detection History (`Riwayat`) & Admin Models (`AdminModels`)
- Search input: Pill-shaped (`border-radius: 999px; border: 2px solid #111111; background: #FFFFFF;`).
- Filter tabs (`Semua`, `AI-Generated`, `Human-Written`): Horizontal pill buttons (`border: 2px solid #111111; border-radius: 999px;`); active = `#B5F279` (lime), inactive = `#FFFFFF` — matching Screen 3's `All / Year / Month` filter bar.
- History cards: `background: #FFFFFF; border: 2px solid #111111; border-radius: 24px; box-shadow: 4px 4px 0 #111111;`.
- Action buttons (`Lihat File PDF`, `Lihat Teks`, `Hapus`): Pill buttons (`border: 2px solid #111111; border-radius: 999px;`):
  - PDF = `#FFCA7A` (peach)
  - View Text = `#FFFFFF` / `#FBF982`
  - Delete = `#FF7E5F` (coral)

---

## 5. Responsive Rules (Laptop & Mobile)

- Always keep `.main-content` filling the viewport cleanly (`width: calc(100vw - 260px);` on desktop, `width: 100%; margin-left: 0;` on `<= 768px`).
- Grids (`.model-grid`, `.models-grid`, `.fitur-grid`) collapse cleanly to `1fr` or `repeat(2, 1fr)` on mobile (`<= 768px`) without horizontal overflow.
- Keep `box-shadow` offsets slightly smaller on mobile (`3px 3px 0 #111111`) so cards never clip at screen edges.
