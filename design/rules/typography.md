# Typography

Adapted from: jakubkrehel/skills `better-typography` (MIT) and nexu-io/open-design `craft/typography.md` (Apache-2.0). The Arabic override table is Masar's own: the source applies its non-Latin correction to CJK, and Arabic needs a different one for a different reason.

## Family

`"IBM Plex Sans Arabic", "IBM Plex Sans", system-ui, sans-serif`, with `"IBM Plex Mono"` for codes and file names only. Load the Arabic and Latin subsets for the weights in use (400, 500, 600, 700). Never let the browser synthesise a weight or a slant; a synthesised 600 is visibly wrong in Arabic.

## Scale

Use the scale in DESIGN.md and nothing else. At most three sizes on one screen for a list or form, four on a dashboard. If a screen needs a fourth size, the hierarchy is wrong.

## Measured, not preferred

These are findings when missed, not taste:

- Unitless `line-height` on every text block.
- Weight 400 or heavier below 18px. Weights 100-300 belong at 28px and up, and even there check contrast.
- A measure of 60-75 characters for prose. Arabic runs wider per character, so cap at 70ch.
- 16px minimum on mobile inputs, or iOS zooms the page on focus.
- `tabular-nums` on every number that changes or aligns.
- No text below 12px anywhere, including captions and table metadata.

## Arabic override (mandatory)

Arabic sits on a taller em box than Latin: ascenders, descenders, dots and optional diacritics occupy space Latin does not use. Latin leading collides.

| Text size | Latin leading | Arabic leading |
| --- | --- | --- |
| Display / H1 (28px+) | 1.1-1.2 | 1.35-1.5 |
| H2 / H3 (20-24px) | 1.2-1.3 | 1.4-1.5 |
| Body (15-18px) | 1.5-1.6 | 1.7-1.8 |
| Small / table (13-14px) | 1.4-1.5 | 1.6-1.7 |
| Caption (12px) | 1.4 | 1.6 |

Never on Arabic: `letter-spacing` other than 0 (any tracking breaks the joins and separates letters that must connect), negative tracking, `text-transform: uppercase` (meaningless), italic (there is no true Arabic italic; the browser slants the glyphs and it reads as a mistake), `text-align: justify` on screen (use `start`), kashida stretching.

`text-align: justify` is allowed in print only, with kashida off, and a ragged last line accepted.

## Numerals

- Western digits (0-9) everywhere in the product. Arabic-Indic (٠-٩) only when Settings says so, and then never mixed in the same view.
- Force LTR on any run of digits with `dir="ltr"` or `<bdi dir="ltr">` inside Arabic text. This is what stops "MSR-010" rendering as "010-MSR" and a phone number reflowing.
- `font-variant-numeric: tabular-nums` for money, counts, codes, dates and totals. Proportional figures are fine in prose.
- Arabic-Indic digits are bidi class AN and behave differently from Western digits. Do not build a layout that assumes one behaviour.

## Headings

One `h1` per page, taken from the page title. No skipped levels. Heading level follows structure, not size; never pick `h4` because it looks right.

## Truncation and wrapping

- One line with ellipsis in dense table cells and card titles, with the full value in `title` and on the record page.
- Two lines maximum for a card title, then ellipsis.
- Never truncate a label, a status, an error message or a money value. Wrap instead.
- Arabic words are long: test the longest real value (a four-part name, a long department) before declaring a column width final.

## Mixed script

A Latin brand, job title or file name inside an Arabic sentence gets `lang="en"` on its own element so screen readers switch voice, and `<bdi>` so it does not disturb the sentence direction. Never wrap a whole paragraph in `dir="ltr"` to fix one word.

## Never

- Text inside an image.
- A heading that is a styled `div`.
- Font sizes in `px` on body text; use `rem` so zoom works.
- More than two weights in one component.
