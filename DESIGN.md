# Design Direction: BLU TRAVEL AND NIGHTLIFE JOURNAL

## Design Read
Reading this as: Multi-page Philippine travel and Metro Manila nightlife editorial journal (interactive archipelago map, 10 destination stories, and creator narrative) for explorers and Manila night owls, in a print-inspired coastal-daylight / midnight-metro editorial style, dial **ENERGY 2 / RHYTHM 3 / MOTION 2**.

## Dials
- **ENERGY 2 (Balanced):** Structured contrast between daylight coastal slate-mist (`#F2F6F9`) and nocturnal metro slate (`#111924`), anchored by real destination photography in the hero rather than a gradient-only banner.
- **RHYTHM 3 (Varied):** Asymmetric split hero, full-width cartographic map stage, two-column feature comparison with editorial sidebar on Home; horizontal lead dispatch + responsive multi-column grid + search/empty/error states on Articles; drop-cap long-form editorial chapters + sticky fact rail on About.
- **MOTION 2 (Purposeful):** Crisp 180-240ms interactive transitions, panel reveal fade on pin selection, and an optional user-toggled soundtrack equalizer animation (off by default, pausable, disabled under `prefers-reduced-motion: reduce`). Zero endless radar pulses.

## Palette (3 Core Colors + 1 Accent + Neutrals)
- **Neutrals:** Coastal Mist `#F2F6F9`, Pure White `#FFFFFF`, Sand Tint `#E8EFF4`, Ink `#16202D`, Muted Ink `#445B70` (Light); Midnight `#111924`, Deep Slate `#1A2533`, Mist `#E6EDF3`, Muted Mist `#A3B6C8` (Dark).
- **Core 1: Maritime Navy:** `#1B2A3D` / `#27374D` for global masthead, cartographic ocean canvas, and footer.
- **Core 2: Island Emerald:** `#047857` (light UI active/badge text) / `#6EE7B7` (dark text) / `#10B981` (map pin) for the 5 Philippine island escapes.
- **Core 3: Nocturnal Violet:** `#6D28D9` (light UI active/badge text) / `#D8B4FE` (dark text) / `#A855F7` (map pin) for the 5 Metro Manila nightlife hotspots.
- **Single Accent: Coastal Seafoam & Sky Focus:** `#9DB2BF` / `#B8CAD8` for interactive CTAs on dark surfaces, paired with `#0369A1` (light) / `#7DD3FC` (dark) for WCAG AA keyboard focus rings.

## Typography
- **Headings (`--font-heading`):** `Newsreader`, Georgia, serif. Gives travel dispatches and venue titles editorial print authority.
- **Body & Controls (`--font-body`):** `Public Sans`, sans-serif. Keeps map labels, chips, and long-form reading clear on small screens.

## Decision Log (R-31)
- **Color:** Maritime navy + emerald/violet dual-category markers directly express "Lakbay by Day, Beats by Night" with verified WCAG AA contrast in both Light and Dark modes.
- **Layout:** Asymmetric split hero and horizontal lead story card break uniform card-grid monotony while keeping navigation to three real pages.
- **Typography:** Editorial display serif (`Newsreader`) paired with humanist sans (`Public Sans`) separates literary travel narrative from interactive map controls.
- **Spacing & Radii:** Three distinct radii (`6px` tags/inputs, `12px` controls/cards, `18px` feature containers) replace uniform pill-everywhere styling and preserve 44px minimum touch targets.
- **Imagery & Icons:** Native `webprog/*.jpg` files with explicit `width`/`height` replace 3.8 MB of inline Base64 data URIs; bespoke inline SVGs replace third-party CDN icon fonts.
