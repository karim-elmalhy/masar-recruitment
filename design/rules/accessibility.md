# Accessibility

Adapted from: W3C WCAG 2.2 (W3C document licence), W3C WAI-ARIA Authoring Practices (APG), addyosmani/agent-skills `accessibility-engineering` (MIT), vercel-labs/web-interface-guidelines (MIT), a11yproject.com checklist (Apache-2.0). Added for Masar: the Arabic screen-reader and RTL specifics, and the per-release measurement protocol.

Target: WCAG 2.2 Level AA. Not "accessible in spirit"; the checks below are the definition.

## Measurable floor

| Requirement | Check |
| --- | --- |
| 1.4.3 Contrast | Body text 4.5:1, large text 3:1, measured on the rendered page |
| 1.4.11 Non-text contrast | Control boundaries and focus rings 3:1 against adjacent colours |
| 1.4.10 Reflow | 320px width and 200% zoom with no horizontal page scroll and no lost function |
| 2.4.7 Focus visible | Every interactive element shows a visible focus ring |
| 2.4.11 Focus not obscured | A sticky header or footer never covers the focused element |
| 2.5.8 Target size | 24×24px minimum, 44×44 for primary touch actions |
| 3.3.1 / 3.3.3 Errors | Errors named in text and paired with a fix |
| 4.1.2 Name, role, value | Every control has an accessible name in Arabic |
| 3.1.1 / 3.1.2 Language | `lang="ar"` on the page, `lang="en"` on Latin runs |
| 2.3.3 Animation | `prefers-reduced-motion` honoured |

## Keyboard

Everything operable by keyboard, in DOM order, with no trap. Esc closes a dialog or menu and returns focus to the trigger. Arrow keys move inside grids, tabs, menus and radio groups, per the APG pattern for each. Tab reaches the skip link first. Custom comboboxes, date pickers and menus are the usual failures: if it is custom, it follows an APG pattern exactly or it is not shipped.

## Structure

Landmarks: `header`, `nav`, `main`, `aside`, one `h1` per page, no skipped heading levels. Skip link: "تخطَّ إلى المحتوى". Each table has a `<caption>` (visually hidden is fine), `<th scope="col">` on header cells, `<th scope="row">` on the identity column, and `aria-sort` on sortable headers. No layout tables, ever.

## Forms

`<label for>` on every field. `autocomplete` on the ones browsers know: name, tel, email, organization, street-address. `inputmode` on numeric fields. `aria-invalid` plus `aria-describedby` pointing at the error text. Error summary with `role="alert"` and `tabindex="-1"`, focused on submit failure. Group related controls in `<fieldset>` with a `<legend>`.

## Live updates

Save, sync and loading state go in `aria-live="polite"`. Submit failures use `role="alert"`. Do not put a whole table in a live region; announce the count that changed ("تم تحديث 3 صفوف") instead.

## Arabic and screen readers

- `lang="ar"` is what makes a screen reader read Arabic with an Arabic voice. A missing `lang` is the single most common Arabic accessibility defect.
- Latin runs inside Arabic sentences get `lang="en"`; a phone number read as Arabic words is a defect.
- Arabic-Indic digits read differently from Western digits. Keep one system so the announcement matches the screen.
- Table navigation in RTL: screen readers announce column order from the DOM, not the visual mirror. Do not reorder columns in JS.
- Icons with a meaning carry an Arabic accessible name; decorative icons are `aria-hidden="true"`.

## Test protocol, per release

1. axe-core on every changed screen. Record violation count and the rule IDs, or record "not run" and why.
2. Keyboard-only pass on one list, one record page and one form: reach, operate, escape, focus return.
3. 200% zoom and 320px width pass.
4. Contrast spot check on the eight token pairs in DESIGN.md.
5. Screen reader pass (VoiceOver on macOS or Safari iOS, NVDA on Windows) on one table and one form, in Arabic, checking `lang`, headers, and error announcement.
6. Print one letter and one payslip, check the PDF for text order and reading order.

Write the results into the release note. Anything not run is stated as not run.
