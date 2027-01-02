# RTL and bidi

Adapted from: nexu-io/open-design `craft/rtl-and-bidi.md` (Apache-2.0, the strongest source found: it is grounded in Unicode UAX #9 rev 51, CSS Logical Properties Level 1, the HTML `dir` and `<bdi>` rules, Tailwind v4, W3C alreq, Material 3 RTL and Apple HIG), with onepurp/arabic-handler `references/css-logical-properties.md` (MIT) for the mapping table and W3C alreq for Arabic script behaviour. Added for Masar: the tables, forms, charts and icon decisions.

## Base direction

`<html dir="rtl" lang="ar">` on every page and every print template. `lang` is not optional: it drives font selection, hyphenation, locale-aware speech and search indexing, and without it screen readers read Arabic with an English voice. Latin runs inside the page get `lang="en"` on their own element.

## Logical properties only

| Physical (never) | Logical (use) |
| --- | --- |
| `margin-left` / `margin-right` | `margin-inline-start` / `margin-inline-end` |
| `padding-left` / `padding-right` | `padding-inline-start` / `padding-inline-end` |
| `border-left` / `border-right` | `border-inline-start` / `border-inline-end` |
| `left` / `right` (positioning) | `inset-inline-start` / `inset-inline-end` |
| `text-align: left` / `right` | `text-align: start` / `end` |
| `float: left` / `right` | `float: inline-start` / `inline-end` |
| `width` + `left` for a rail | `inline-size` + `inset-inline-start` |

Physical `left`/`right` survives only for geometry that never mirrors: safe-area insets, an optical nudge on a logo, a canvas transform.

## Mirroring matrix

| Mirrors | Does not mirror |
| --- | --- |
| Sidebar side, drawer side, breadcrumb separators, chevrons, pagination arrows, list indents, text alignment, stepper direction, table column order (via `dir`) | Clock faces, media play/pause/stop, logos and brand marks, digits, phone, IBAN, email, URLs, checkmarks, warning triangles, keyboard glyphs |

Charts: categorical axes mirror, so the first category sits at the inline-start. Numeric axes do not mirror; numbers increase to the right in both directions. A time axis follows reading direction and must be labelled, and the choice stays the same across every chart in the app.

## Icons

Directional icons need an RTL variant: back and forward arrows, reply, indent, undo and redo, list numbering, sort chevrons, "next step". Prefer a real mirrored asset. `transform: scaleX(-1)` is acceptable only for a symmetric directional glyph; never on a logo, a checkmark, a warning triangle, or an icon containing text or a letter.

## Bidi isolation

- Force LTR on intrinsically LTR values even inside an RTL paragraph: phone, IBAN, card number, employee code, national ID, email, URL. Use `<bdi dir="ltr">` rather than bare `<bdi>`, because those values are mostly weak or neutral characters and first-strong detection guesses wrong.
- Bare `<bdi>` is fine for a mixed value whose direction should follow its own first strong character, such as a username or a model number inside a sentence.
- Inputs of those types get `dir="ltr"` on the control; the label and helper text stay RTL.
- LRI (U+2066) and PDI (U+2069) only where HTML is unavailable: Sheets formulas, WhatsApp and email templates, plain-text exports. Never hand-type them into HTML.
- Never fix a bidi problem with a character insert you cannot explain; find the run boundary instead.

## Punctuation and numbers

- Arabic comma "،" and question mark "؟" in Arabic sentences. No English punctuation inside Arabic prose.
- Brackets and parentheses are mirrored by the bidi algorithm; never hand-place them, and never start a line with a closing bracket by forcing a break.
- Numerals follow locale, not paragraph direction. Western digits stay LTR inside RTL text; Arabic-Indic digits are class AN and behave differently. Never mix the two systems in one string or one view.

## Tables

DOM order stays logical: the first column is the first in the DOM. Direction does the mirroring. Never reverse a column array in JS to "make it RTL". The identity column is first in the DOM, so it renders at the visual right.

## Forms

Labels, helper text and errors align to start. Required and optional markers sit at the inline-end of the label. The error summary aligns to start. A field's error icon sits at the inline-start of its message.

## Scroll and overflow

Horizontal scroll containers start at the right. A wide table at 320px scrolls inside its own container, never the page, and shows a scroll affordance. Scrollbar side follows the browser's own RTL behaviour; do not force it.

## Verification

Grep the codebase for `left:`, `right:`, `margin-left`, `margin-right`, `padding-left`, `padding-right`, `text-align: left`, `text-align: right`, `float:` and `translateX`. Each remaining hit needs a comment saying why it does not mirror. Then check the rendered page: sidebar, breadcrumb, table, pagination, form error, toast, drawer, and one icon set.
