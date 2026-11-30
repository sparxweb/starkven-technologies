# STARKVEN Design Tokens — Bright Purple System (Phase 0 Spec)

All components in Phase 1+ must consume these CSS custom properties via Tailwind `@theme inline` tokens—never hardcoded hex values inside component JSX.

---

## 1. Colour Tokens (`:root`)

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#FFFFFF` | Primary page & editorial section background |
| `--bg-subtle` | `#FAF9FE` | Alternating soft off-white sections |
| `--surface-card` | `#FFFFFF` | Elevated cards, forms, and detail panels |
| `--surface-lavender` | `#F4F0FF` | Secondary lavender cards, highlights, and soft badges |
| `--surface-muted` | `#F4F4F8` | Neutral light-grey dividers, pills, and subtle tracks |
| `--text-primary` | `#111018` | Display headings, primary titles, high-contrast labels |
| `--text-secondary` | `#4A4958` | Body copy, descriptions, secondary descriptions |
| `--text-muted` | `#717082` | Captions, metadata, placeholders |
| `--accent` | `#6D28D9` | Primary STARKVEN purple (links, active tabs, icons) |
| `--accent-bright` | `#7C3AED` | Interactive hover states & bright accent highlights |
| `--accent-gradient` | `linear-gradient(135deg, #6D28D9 0%, #8B5CF6 55%, #A855F7 100%)` | Selective primary pill CTAs & hero focal highlights |
| `--accent-foreground` | `#FFFFFF` | Text on purple buttons & badges |
| `--border-subtle` | `#E6E4F0` | Hairline dividers (`Services` rows, card borders) |
| `--border-strong` | `#D1CCE6` | Hover borders, active pills, input underlines |

---

## 2. Elevation, Glow & Radius Tokens

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--shadow-card` | `0 8px 30px rgba(17, 16, 24, 0.05)` | Restrained card elevation on white/off-white |
| `--shadow-purple-soft` | `0 12px 32px rgba(109, 40, 217, 0.16)` | Primary pill CTA & active card hover lift |
| `--radius-card` | `24px` (`rounded-3xl`) | Project showcase containers & pricing cards |
| `--radius-media` | `16px` (`rounded-2xl`) | Project preview images & gallery tiles |
| `--radius-pill` | `9999px` (`rounded-full`) | Buttons, category filters, and status badges |

---

## 3. Typography & Motion Tokens

- **Display / Headings:** `--font-space-grotesk` (`Space Grotesk`), uppercase or crisp editorial case, `letter-spacing: -0.03em` to `-0.04em`.
- **Body / UI:** `--font-manrope` (`Manrope`), `15px–17px` base body, `line-height: 1.65`.
- **Motion:**
  - Standard ease: `cubic-bezier(0.22, 1, 0.36, 1)` (`duration: 0.45s–0.6s`).
  - All scroll reveals & parallax transforms must honor `prefers-reduced-motion: reduce`.
