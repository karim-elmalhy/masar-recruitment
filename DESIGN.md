# DESIGN.md — Masar (مسار)

Single source of truth for tokens, type scale, spacing, radius, elevation, layout and motion. Every value a component needs lives here. Components read tokens; they never carry their own values.

Format follows the DESIGN.md convention used by the awesome-design-md corpus (MIT). Values below are the Masar identity: olive accent, graphite shell, IBM Plex Sans Arabic.

Status: v2 (modern). The measurable rules (contrast, RTL, tap targets, numeric alignment, no text under 12px, state = colour + word + icon) are unchanged. The visual language was revised on 2 Jan 2027 because v1 produced a plain 2015-style console: tinted neutral ground, white surfaces, soft elevation instead of borders, a real type scale, larger radius, and data visualisation tokens. Values marked `TODO` are decided by the client.

## 1. Brand

- Product: نظام مسار لإدارة الموارد البشرية.
- Personality: هادئ، دقيق، مؤسسي. Quiet, precise, institutional. It is a console people use for hours, not a landing page.
- Reference layout: dark graphite sidebar, dense tables, olive accent used sparingly.
- The accent is a signal, not decoration: primary action, current location, selected row. Nothing else.

## 2. Colour

Four layers, with a share of pixels to keep them honest: neutrals 70-90%, accent 5-10%, semantic 0-5%, effects under 1%.

| Token | Value | Use | Measured contrast |
| --- | --- | --- | --- |
| `--bg` | `#F3F3EF` | tinted neutral page ground | fg on bg 15.7:1 |
| `--surface` | `#FFFFFF` | cards, tables, inputs | fg on surface 17.17:1 |
| `--surface-2` | `#ECEDE7` | inset panels, table header tint | muted on surface-2 5.5:1 |
| `--fg` | `#1A1C18` | body text | 16.01:1 on bg |
| `--muted` | `#5C6157` | secondary text, labels | 6.36:1 on surface |
| `--border` | `#E5E6E0` | rare structural divider only; prefer background or space | decorative, never a control boundary |
| `--border-strong` | `#7C8478` | input and control boundaries | 3.87:1 on surface, 3.44:1 on surface-2 |
| `--accent` | `#4D7C0F` | primary action, selection, focus | 4.99:1 on surface, 4.66:1 on bg |
| `--accent-700` | `#3F660C` | accent text on tinted surfaces | 6.74:1 on white, 5.94:1 on accent-soft |
| `--accent-300` | `#A3C46A` | focus ring on dark surfaces | 8.46:1 on sidebar |
| `--accent-soft` | `#EDF3E1` | selected row, chips | accent alone on it is 4.40:1, so chip text uses `--accent-700` |
| `--sidebar` | `#1C1F1A` | sidebar background | sidebar-fg 13.74:1 |
| `--sidebar-fg` | `#E8EAE4` | sidebar text | 13.74:1 |
| `--sidebar-muted` | `#A7AFA0` | sidebar secondary text | 7.37:1 |
| `--sidebar-active` | `#2A2E26` | active nav row | 1.20:1 against sidebar, so the active row also carries the accent bar and 600 weight |
| `--success` | `#17694F` | success text and icon | 6.62:1 on white |
| `--success-soft` | `#E6F2ED` | success chip background | use `--success` text on it |
| `--warn` | `#8A5A00` | warning text and icon | 5.43:1 on warn-soft |
| `--warn-soft` | `#FFF4DC` | warning chip background | |
| `--danger` | `#B42318` | error and destructive | 6.57:1 on white |
| `--danger-soft` | `#FDECEA` | error chip, invalid field | 5.75:1 |
| `--info` | `#1E4E79` | informational | 8.67:1 on white |

Ratios above were computed with the WCAG 2.x relative luminance formula for this file. If you change a value, recompute and update the row.

Rules that the numbers imply:

- `--accent` is the focus ring on light surfaces, `--accent-300` on the graphite sidebar. Olive on graphite is only 3.34:1, below the 3:1 UI minimum with no margin, so do not use it there.
- `--border` never bounds a control on its own. Inputs, selects, table cell separators that carry meaning and checkbox outlines use `--border-strong`.
- Chips and selected rows use `--accent-700` on `--accent-soft`. `--accent` on `--accent-soft` is 4.40:1 and fails AA for body-size text.
- Success is a cooler teal, not green, because olive accent and a green success are confusable at chip size. Success always carries its Arabic label.

TODO: confirm the neutral temperature (warm grey above) against the printed letterhead.

## 3. Typography

Family stack, in order:

```css
--font-sans: "IBM Plex Sans Arabic", "IBM Plex Sans", system-ui, -apple-system, "Segoe UI", sans-serif;
--font-mono: "IBM Plex Mono", ui-monospace, monospace;
```

Load Arabic and Latin subsets for the weights you actually use (400, 500, 600, 700). Do not let the browser synthesise a weight or a slant.

| Role | Size / line-height (rem) | Weight | Use |
| --- | --- | --- | --- |
| Display | 2 / 2.5 | 600 | one per app, the dashboard greeting only |
| H1 | 2 / 2.5 | 600 | page title (32px) |
| H2 | 1.5 / 2 | 600 | section, modal title |
| H3 | 1.125 / 1.6 | 600 | card title, form group |
| Body | 0.9375 / 1.625 | 400 | Arabic body text (15/26) |
| Table | 0.875 / 1.375 | 400, header 500 | table cells |
| Small | 0.8125 / 1.375 | 400 | helper text, meta |
| Caption | 0.75 / 1.125 | 400 | timestamps, footnotes |

Arabic override, and it is not optional: Arabic sits on a taller em box than Latin, so Latin leading collides. Body Arabic runs at 1.7-1.8 line-height, headings at 1.35-1.5, never 1.0-1.2. `letter-spacing` stays 0 on Arabic, because any tracking breaks the joins. No negative tracking, no uppercase (meaningless in Arabic), no italic (there is no true Arabic italic; the browser slants it badly).

Numerals: `font-variant-numeric: tabular-nums` on every number that aligns or changes: money, counts, codes, dates, totals. Western digits by default. See `design/rules/typography.md` for the full policy and `design/rules/print-arabic-documents.md` for the print exception list.

## 4. Spacing

Base unit 4px. Use only these steps: 4, 8, 12, 16, 24, 32, 48, 64.

| Token | px | Use |
| --- | --- | --- |
| `--space-1` | 4 | icon to label |
| `--space-2` | 8 | inside a control |
| `--space-3` | 12 | table cell inline padding |
| `--space-4` | 16 | card padding, field gap |
| `--space-5` | 24 | section gap, page gutter |
| `--space-6` | 32 | block separation |
| `--space-7` | 48 | page top |
| `--space-8` | 64 | rare, empty-state breathing room |

## 5. Radius, border, elevation

- Radius: `--radius-sm: 8px` (inputs, chips, buttons), `--radius-md: 12px` (cards, table containers), `--radius-lg: 16px` (modals, drawer edge), `--radius-full: 999px` (status chips, avatars, segmented controls).
- Border: 1px `--border` for structure, 1px `--border-strong` for controls.
- Elevation: three levels only, and elevation means "raised above the ground". `--shadow-1: 0 1px 2px rgba(26,28,24,.04), 0 6px 16px -8px rgba(26,28,24,.12)` for a surface on the tinted ground; `--shadow-2: 0 4px 16px rgba(26,28,24,.12)` for a popover; `--shadow-3: 0 16px 40px rgba(26,28,24,.18)` for a modal. No glow, no coloured shadow, no 1px border around every surface.

## 6. Layout

| Token | Value |
| --- | --- |
| Sidebar width | 240px expanded, 64px collapsed, fixed, inline-start |
| Header height | 56px, sticky, surface background, 1px bottom border |
| Content max-width | 1440px |
| Page gutter | 24px (16px under 768px) |
| Grid | 12 columns, 24px gap |
| Record page | 2fr main / 1fr side above 1200px, one column below |
| Table density | compact row 36px, comfortable row 48px, header 40px |
| Prose measure | 60-75 characters (letters, policy pages) |

Breakpoints: 480, 768, 1024, 1280, 1536. Mobile is not the primary surface but must not break: the sidebar becomes a drawer, tables become stacked cards or scroll horizontally inside their own container.

## 7. Components (specs live in the rule files)

| Component | Token source | Spec |
| --- | --- | --- |
| Button (primary, secondary, ghost, danger) | accent, border-strong, danger | `layout-and-pages.md` |
| Input, select, combobox, date | border-strong, radius-sm | `forms-and-validation.md` |
| Table, toolbar, filter bar, pagination | surface-2, border, accent-soft | `density-and-tables.md` |
| Status chip | success/warn/danger/info soft pairs | `colour-and-contrast.md` |
| Modal, drawer, toast | shadow-2, shadow-3 | `motion.md` |
| Sidebar, header, tabs | sidebar tokens | `layout-and-pages.md` |
| Letter, payslip | print tokens | `print-arabic-documents.md` |

## 8. Motion

Token scale taken from transitions.dev's motion tokens (custom licence, free for commercial use), capped for a dense console:

| Token | Value | Use here |
| --- | --- | --- |
| `--duration-micro` | 80ms | hover, press, toggle, focus ring |
| `--duration-quick` | 150ms | popover, tooltip, dropdown, badge |
| `--duration-fast` | 250ms | modal, drawer, toast (the ceiling in the console) |
| `--duration-medium` / `--duration-slow` | 350ms / 400ms | careers page only, never the console |
| `--ease-smooth-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | entrances |
| `--ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | exits, 80-100ms |
| `--duration-stagger` | 40ms | list stagger, only where a list genuinely arrives at once |

Transform and opacity only. Recipe map, RTL direction and the excluded recipes are in `design/rules/motion.md`.

## 9. Iconography

Monoline SVG, 1.75px stroke at 20px, `currentColor`, 16px in dense tables and 20px elsewhere. Directional icons need an RTL variant. No emoji as an icon. Full rules in `rtl-and-bidi.md`.

## 10. Voice

MSA, formal, short, verb-first buttons. One term per concept, taken from `arabic-ui-terms.md`. No exclamation marks, no "الرجاء" in every sentence, no English where Arabic exists.

## 10b. Data visualisation

Small, honest charts only, drawn as inline SVG from real numbers; no chart library.
- Sparkline: 32px tall, 2px stroke `--accent`, no axes, last point marked with a 4px dot.
- Bar / column: 8px radius top corners, `--accent` for the current period, `--surface-2` for the rest, value on hover and as a visible label for the latest.
- Attendance strip: 7-14 cells, 8px radius, cell colour = status soft token, with a legend that uses colour + word.
- Chart text uses Caption 12px `--muted`; numbers use tabular figures. Never colour-only meaning.

## 10c. Motion recipes in use

`transitions.dev` recipes copied into `assets/css/`: 05 menu dropdown, 06 modal, 22 toast, 41 focus ring, 45 progress bar, 54 table sort reorder, 40 button loading, 47 chip add/remove. Durations come from the motion tokens; nothing over 250ms in the console.

## 11. Print

A4, millimetres, `@page` rules, letterhead from Settings, one numeral system per document. Full rules in `print-arabic-documents.md`.

## 12. Open decisions (fill before the rebuild ships)

- TODO: logo file, its aspect ratio and its reserved box in the letterhead.
- TODO: numeral system for printed documents (Western default, Arabic-Indic on request).
- TODO: Hijri date as secondary line on letters and payslips: yes or no.
- TODO: the six department names and their Arabic short forms.
- TODO: employee code prefix and width (current pattern `MSR-010`).
- TODO: whether payslips print the net pay in words (تفقيط).

## 13. Proposed visual language v3 (violet→teal accent family) — awaiting client verdict

Built 2 Jan 2027 against the client's reference screenshots. This section is a proposal layered on v2: the measurable rules above stay in force. Olive remains only where it already carries meaning (the brand mark and the print header); the accent family below replaces it everywhere else if approved.

### 13.1 Accent family

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--accent` | `#6D4DF2` | `#6D4DF2` (fill) / `#B9A6FF` (text) | primary fill, active nav, focus |
| `--accent-2` | `#2DD4BF` | `#2DD4BF` (fill) / `#5EEAD4` (text) | second stop of the gradient, chart series 2 |
| `--accent-text` | `#5B3FE0` | `#B9A6FF` | accent text and links on surfaces |
| `--accent-2-text` | `#0E7490` | `#5EEAD4` | teal text on surfaces |
| `--accent-soft` | `#EDE9FE` | `#241F45` | chips, selected rows, tinted cards |
| `--accent-2-soft` | `#D5F5F1` | `#12332F` | teal chips |
| `--grad` | `linear-gradient(135deg,#6D4DF2,#2DD4BF)` | same | hero KPI card, gradient icon tiles, active nav row, promo card |

Gradient rule: never put body text on the gradient below 4.5:1. White on `#6D4DF2` is 5.26:1 (passes for 600-weight labels and large numerals); the dark-on-teal end (`#151827` on `#2DD4BF`) is 9.47:1 and is used only for small chips on teal fills. The gradient stops at the card; it is not a page background.

### 13.2 Neutrals and dark mode

| Token | Light | Dark |
| --- | --- | --- |
| `--bg` | `#F5F6FB` | `#0A0D1A` |
| `--surface` | `#FFFFFF` | `#121628` |
| `--surface-2` | `#EEF0F8` | `#1A1F36` |
| `--fg` | `#151827` | `#EEF0FF` |
| `--muted` | `#5B6180` | `#A3AACB` |
| `--border` | `#E4E7F2` | `#232A47` |

### 13.3 Recomputed contrast (WCAG 2.x, measured)

| Pair | Light | Dark |
| --- | --- | --- |
| fg on bg | 16.33:1 | 17.08:1 |
| fg on surface | 17.62:1 | 15.83:1 |
| muted on surface | 6.06:1 | 7.83:1 |
| muted on surface-2 | — | 7.09:1 |
| accent-text on surface | 6.50:1 | 8.51:1 |
| accent-2-text on surface | 5.36:1 | 12.12:1 |
| accent-text on accent-soft | 5.47:1 | 8.68:1 |
| accent-2-text on accent-2-soft | 4.63:1 | 9.22:1 |
| white on accent fill `#6D4DF2` | 5.26:1 | 5.26:1 |
| dark `#151827` on teal fill `#2DD4BF` | 9.47:1 | 10.39:1 |

All text pairs clear 4.5:1 in both modes. Semantic text on soft chips in dark mode: success `#5EEAD4` on `#12332F` 9.22:1; warning `#FCD34D` on `#3A2E0B`; danger `#FCA5A5` on `#3A1512`; info `#93C5FD` on `#13213A`.

### 13.4 Component shifts this family brings

- Icon tiles: 36px, radius 12px, gradient fill, white glyph — one per module in the sidebar and per KPI card.
- KPI cards: white card with tinted `--accent-soft` top-left wash; one hero card per screen on the gradient, white text.
- Chips: soft background + semantic text + glyph, never colour alone.
- Sidebar: white (light) / `#121628` (dark), gradient active row, promo card at the foot.
- Tab bar inside each module; per-module hero strip above content.
- Tables: 54px rows, avatars, tabular numerals, chips in the last column.
- Charts: area and bar series use the gradient stops; donut and radar use accent/accent-2/semantic hues; heat map uses accent at 15–85% opacity.
- Settings: cards in a two-column grid, sticky save/cancel bar at the bottom, no tab bar.
