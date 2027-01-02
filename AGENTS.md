# AGENTS.md — Masar design contract

Masar (مسار) is an Arabic-first, RTL HR system. Front end: static HTML, CSS and vanilla JS on GitHub Pages. Backend: Google Apps Script. Data: Google Sheets and Drive. No framework, no build step, no component library.

This file is the index. Read only the rules your change touches, then run the gate.

## The three things that are authoritative

1. **DESIGN.md** is the single source of truth for tokens, type scale, spacing, radius, layout and motion values. If a value is not in DESIGN.md, add it there first, then use it. Never hardcode a hex, a font size or a spacing value in a component.
2. **design/rules/** is how this project builds interfaces. A rule that is not written here is not a rule; do not invent conventions mid-task.
3. **Settings** is the single source for company name, logo, letterhead, departments and working hours. Never hardcode a company name, logo, address or signature in HTML, CSS or a print template.

## Read order

| You are changing | Read |
| --- | --- |
| Any page, shell, navigation, record layout | `design/rules/layout-and-pages.md` |
| A table, list, filter, export | `design/rules/density-and-tables.md` |
| A form, validation, error copy | `design/rules/forms-and-validation.md` |
| Any screen that fetches or saves | `design/rules/state-coverage.md` |
| Type, headings, numbers in text | `design/rules/typography.md` |
| Colour, status, contrast | `design/rules/colour-and-contrast.md` |
| Transitions, toasts, drawers | `design/rules/motion.md` (maps to transitions.dev recipes) |
| Anything directional, icons, mixed Arabic/Latin | `design/rules/rtl-and-bidi.md` |
| Any Arabic string the user reads | `design/rules/arabic-ui-terms.md` |
| Keyboard, focus, screen reader, WCAG | `design/rules/accessibility.md` |
| Letters, payslips, reports on paper or PDF | `design/rules/print-arabic-documents.md` |
| Before you call a screen finished | `design/rules/review-gate.md` |

## Non-negotiables

- `<html dir="rtl" lang="ar">` on every page and every print template. Latin runs get `lang="en"`.
- Logical CSS properties only: `margin-inline`, `padding-inline`, `inset-inline`, `border-inline`, `text-align: start`. Physical `left`/`right` is allowed only for geometry that never mirrors.
- Every list, table, form and panel renders all five states: loading, empty, error, populated, edge. A screen with only the populated state is unfinished.
- Colour is never the only signal. Status is colour plus Arabic label plus icon.
- WCAG 2.2 AA: 4.5:1 body text, 3:1 for UI and focus, 24×24px minimum target, visible focus never removed.
- Western digits (0-9) everywhere in the product, forced LTR inside Arabic. Arabic-Indic digits only where Settings says so, and never mixed in one view.
- Arabic never takes `letter-spacing`. No negative tracking. No kashida stretching.
- No personal name of the developer or the builder anywhere: not in UI, code comments, meta tags, commit footers or print footers.
- Use the Arabic labels from `design/rules/arabic-ui-terms.md`. Do not invent a new label when the glossary has one.

## Workflow for a UI change

1. Read the tokens in DESIGN.md.
2. Read the rule file for the surface you are changing.
3. Build with tokens, logical properties and all states.
4. Run `design/rules/review-gate.md` on the screen and record the result.
5. Run axe-core on the screen; record violations, or record "not run".
6. Screenshot at 320px, 768px and 1280px, at 200% zoom, and the RTL mirror if a layout changed.
7. State in the commit note what you could not verify.

## Reference library, not a dependency

`transitions.dev` (Jakubantalik/transitions.dev) is the motion recipe source: copy the CSS you need into `assets/css/`, keep its reduced-motion guard, and do not vendor the site, CLI or Refine panel. Its licence allows commercial use, modification and shipping to users, and forbids redistributing the library itself as a product. Everything else referenced in `design/rules/` is read as a spec, not imported.

## Deliberately not here

- No component library and no import of one. The design systems referenced in the rule files are spec references, not dependencies.
- One theme only. Do not invent a dark theme.
- No print pipeline other than browser print to PDF.

## Provenance

Every rule file names what it was adapted from and what was added for Masar. If you change a rule, update that line. Adapted material keeps its original licence (MIT, Apache-2.0 or W3C document licence) and the rule files carry the attribution line for that reason.
