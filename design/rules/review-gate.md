# Review gate

Run this per screen before calling it finished. Answer each line pass or fail. A fail is fixed or recorded as open with a reason. "Not verified" is an allowed answer and is written down; silence is not.

Sources behind the checks: vercel-labs/web-interface-guidelines (MIT), jakubkrehel/skills `interface-review` and `better-accessibility` (MIT), addyosmani/agent-skills `accessibility-engineering` (MIT), W3C WCAG 2.2 and APG, plus the Masar rule files.

## A. Structure

- [ ] One `h1`, matching the page title, no skipped heading levels.
- [ ] Landmarks present (`header`, `nav`, `main`), skip link first in the DOM.
- [ ] One primary action on the screen; secondary actions in an overflow; destructive actions separated.
- [ ] Reading order equals DOM order; nothing reordered with CSS.
- [ ] No card inside a card; sections are heading plus content.

## B. RTL

- [ ] `dir="rtl" lang="ar"` on the document; `lang="en"` on Latin runs.
- [ ] Grep for `left:`, `right:`, `margin-left`, `padding-left`, `text-align: left`, `float:` returns only justified hits with a comment.
- [ ] Sidebar, breadcrumb, table, pagination, drawer and toast all render on the correct side.
- [ ] Phone, IBAN, employee code and email forced LTR (`<bdi dir="ltr">` or `dir="ltr"` on the input).
- [ ] Directional icons mirrored; logos, checkmarks and numbers not mirrored.
- [ ] Arabic punctuation used in Arabic strings ("،" and "؟").

## C. States

- [ ] Loading: skeleton at the real layout size, plus the 15-second slow notice.
- [ ] Empty: Arabic headline, one sentence, one action.
- [ ] Error: plain cause, recovery action, input preserved.
- [ ] Populated: the real case with real-looking data.
- [ ] Edge: longest name, missing optional field, 1,000+ rows or the largest real set.
- [ ] Permission denied and session expired handled.
- [ ] No spinner without a timeout; no toast as the only error channel.

## D. Type

- [ ] Every size comes from the DESIGN.md scale; no ad-hoc `px` font sizes.
- [ ] Arabic line-height 1.7-1.8 body, 1.35-1.5 headings.
- [ ] No `letter-spacing` on Arabic, no italic, no uppercase.
- [ ] `tabular-nums` on money, counts, codes and dates.
- [ ] No text below 12px; nothing truncated except table cells and card titles.

## E. Colour

- [ ] Accent used at most twice on the screen.
- [ ] Status is colour plus Arabic label plus icon.
- [ ] Control boundaries use `--border-strong`, not `--border`.
- [ ] Focus ring visible on every interactive element, 3:1 against its surface.
- [ ] Contrast sampled: body text, muted text, chip text, button label.

## F. Forms

- [ ] Visible label on every field; no placeholder-as-label.
- [ ] Required and optional marked in words.
- [ ] Validation on blur and submit, never on first keystroke.
- [ ] Error summary on submit failure, focused, with links to fields.
- [ ] LTR fields set; Arabic-Indic digits normalised on paste.
- [ ] Unsaved-changes guard; double submit prevented; save state announced.

## G. Tables

- [ ] Caption, `scope` on headers, `aria-sort` where sortable.
- [ ] Numbers LTR, tabular, aligned to the inline-end.
- [ ] Dates as DD/MM/YYYY, no relative time.
- [ ] Filters in the URL, active filters as removable chips, count shown.
- [ ] Pagination with a stated range; selection survives paging.
- [ ] Bulk actions only on selection, with count and a confirm that names the change.
- [ ] Horizontal scroll inside the table container only, identity column pinned.

## H. Accessibility

- [ ] axe-core run on the screen; violations recorded (or "not run" recorded).
- [ ] Keyboard-only pass: reach, operate, escape, focus return.
- [ ] 200% zoom and 320px width, no lost content, no page-level horizontal scroll.
- [ ] 24×24px targets; 44×44 for primary touch actions.
- [ ] `prefers-reduced-motion` respected.
- [ ] Screen reader pass on the table or form (Arabic voice, headers announced).

## I. Copy

- [ ] Every label taken from `arabic-ui-terms.md`; no synonym drift.
- [ ] Buttons verb-first, under 5 words.
- [ ] Errors name the cause and the fix, no codes, no blame.
- [ ] No exclamation marks, no "الرجاء" padding, no English where Arabic exists.
- [ ] Dates and money formatted as specified.

## J. Print

- [ ] If the screen prints: chrome hidden, `thead` repeated, filter UI replaced by a one-line summary.
- [ ] A4 checked, letterhead not clipped, page numbers present.
- [ ] One numeral system in the document; identifiers never in Arabic-Indic.
- [ ] Greyscale check: no meaning carried by colour alone.

## Record

```
Screen:
Date:
Reviewed by:
A structure: pass/fail
B RTL: pass/fail
C states: pass/fail
D type: pass/fail
E colour: pass/fail
F forms: pass/fail
G tables: pass/fail
H accessibility: pass/fail (axe violations: n)
I copy: pass/fail
J print: pass/fail
Not verified, and why:
Open issues carried:
```
