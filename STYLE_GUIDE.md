# Design Guidelines — LearnAdaptive Style Guide

## 1. Color Palette
- **Base:** Authentic greyscale — true neutrals (not blue-tinted or warm-tinted greys). Use a defined scale:
  - Background Dark: `#0A0A0A`
  - Surface 1 (Cards / Panels): `#1A1A1A`
  - Surface 2 (Elevated / Toggles): `#2A2A2A`
  - Borders / Subtle Separators: `#3A3A3A` or `#4A4A4A`
  - Muted Text / Placeholders: `#8A8A8A`
  - Secondary Text: `#C4C4C4`
  - Primary High-Contrast Text: `#F2F2F2`
- **No Secondary Brand Colors:** No gradients, no decorative color blocks.
- **One Accent Only:** A balanced yellow (not neon, not pastel — mid-saturation, e.g. `#E8B923` range) reserved strictly for:
  - Primary CTA buttons
  - Active/selected states (toggle, focus ring)
  - Critical highlights (e.g. OTP timer, key status indicator)
- **Rules on Yellow:** Yellow must never be used for body text, backgrounds, or decorative icons. It marks action, not decoration.
- **Visual Weight Ratio:** Maintain a strict ratio: greyscale should dominate ~95% of visual weight; yellow should read as a deliberate accent, not a theme.

---

## 2. Typography & Content
- **One idea per line, one instruction per screen:** No repeated phrasing across labels, buttons, and helper text (e.g., do not say "Sign in" in the header, the button, and the helper text — vary or remove).
- **Helper & Microcopy:** Must add new information, not restate the button above it.
- **Avoid Filler Phrases:** Cut anything descriptive that doesn't change user behavior (e.g., remove generic marketing fluff).
- **Consistent Type Hierarchy:** One heading style, one body style, one label style. No mixing of weights for emphasis — use color/size sparingly instead.

---

## 3. Layout & Structure
- **Max Actions:** Maximum 2 primary actions visible per screen.
- **Grouping:** Group related actions; don't stack unrelated entry points in the same visual block.
- **Whitespace:** Generous whitespace over dense grouping — greyscale minimalism needs breathing room to avoid feeling flat or heavy.
- **Icons:** Monochrome/greyscale by default, outline style, consistent stroke width. Yellow only on icons tied to the CTA itself.

---

## 4. Component Styling
- **Buttons:** Flat fills, no gradients.
  - Primary CTA = Yellow fill (`#E8B923`), dark text (`#0A0A0A`).
  - Secondary actions = Greyscale outline or ghost button, never a second color.
- **Inputs:** Dark greyscale field (`#1A1A1A`), subtle border (`#333333`), yellow border/ring (`#E8B923`) only on focus state.
- **Lighting & Depth:** No decorative glowing shadows or colorful glow effects for emphasis — use contrast (light-on-dark greyscale steps) instead.

---

## 5. Tone
- **Voice:** Professional, restrained, functional.
- **Copy Standards:** No exclamation marks, no overly friendly/casual copy, no unnecessary reassurance text.
- **Elimination Rule:** Every visible element should justify its presence — if removing it doesn't reduce clarity, remove it.
