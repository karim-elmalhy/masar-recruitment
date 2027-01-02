# Arabic print documents: letters, payslips, reports

Written from scratch for Masar. No source repo found that encodes Arabic business-document print layout as agent rules (searched 2 Jan 2027); the rules below are derived from CSS Paged Media behaviour, browser print behaviour, Arabic typography practice, and the client's own letterhead.

Scope: the printable letter (خطاب), the circular (تعميم), the payslip (قسيمة الراتب), the loan and mission forms, and printed reports. Everything goes through browser print to PDF. No PDF server, no design tool.

## Page

```css
@page { size: A4; margin: 20mm 18mm 22mm 18mm; }
```

- A4 is 210×297mm. Set every print dimension in `mm` or `pt`, never `px`; 1mm = 3.78px at 96dpi and rounding is what makes a letterhead drift.
- Margins stay symmetric left and right. The page box is physical, so symmetric margins keep the RTL body safe if the browser gets `direction` wrong on the page box.
- Letterhead documents that must bleed to the paper edge use `@page { margin: 0 }` plus an inner `.sheet` with its own padding, so the letterhead is positioned in the sheet, not the margin.
- Reserve the top 38mm for the letterhead and the bottom 22mm for the footer. Body text never enters either band.
- One `.sheet` per document. Never paginate by hand with `<br>`.

## Letterhead

- Logo at the inline-start of the top band, height 16-20mm, aspect ratio preserved, `object-fit: contain`. The logo file comes from Settings; nothing is drawn in code.
- Company name in 16pt 600 beside or under the logo, then the legal line (address, phone, email, tax registration) in 8.5pt `--muted`.
- Reference line under the band: document number, date, and the addressee, in a 2-column grid with `dir="rtl"`.
- Footer: page number and a document reference. Never the developer's name, never a build timestamp, never a URL of the app.
- The letterhead is a fixed-height block, not a background image, so it survives a browser that strips backgrounds.

## Type

- IBM Plex Sans Arabic, 10.5-11pt body, 9pt in tables and footnotes, 13-14pt for the document title, 8.5pt for the legal footer.
- Arabic line-height 1.7 in print. Latin leading in print collides the same way it does on screen.
- No `letter-spacing`, no italic, no uppercase.
- `text-align: justify` is allowed here and only here, with kashida off. Accept a ragged last line.
- Ensure the font is loaded before printing: wait for `document.fonts.ready`, then open the print dialog. A fallback font changes the line count and can push a signature block onto its own page.

## Colour and ink

- `print-color-adjust: exact` (`-webkit-print-color-adjust: exact`) only on the letterhead mark and on a status chip that must keep its tint.
- Assume a mono laser printer: no meaning may depend on colour. Status prints as a word plus a symbol.
- Rules 0.5pt minimum, prefer 0.75pt. Hairlines at 1px disappear on a 600dpi printer.
- Text is black. Olive accent appears in the letterhead and in a single rule under the title, nowhere in body text.

## Numerals (the rule that matters most)

One numeral system per document, chosen in Settings, default Western (0-9).

Never print in Arabic-Indic digits, under any setting:

- Employee code (`MSR-010`), national ID, IBAN, bank account, phone, email.
- Document, payslip and payroll reference numbers, file names, sheet names.
- The machine-readable line in the footer.
- Any date in a table or a form field.

Never print in Latin digits:

- A Hijri date when the document's numeral system is Arabic-Indic.
- A number that is part of an Arabic-Indic sentence ("المادة ٣" not "المادة 3" in that document).
- Page numbers when the document is set to Arabic-Indic: CSS counters print Latin digits, so either accept Latin page numbers, or run a small post-process that maps the digits, and check the result. Do not mix.

Prose dates are written with the month in words: "5 يناير 2027". `05/01/2027` belongs in tables and fields only. A date inside a sentence is never in the ambiguous numeric form.

Money: `1,250.00 ر.س`, digits LTR, currency label after the number, `white-space: nowrap`, tabular figures, decimal points aligned down the column.

## Page numbers and running headers (browser limits, stated plainly)

- CSS `@page` margin boxes (`@top-center`, `@bottom-right`) and `counter(page)` inside them are not supported in Chrome. They work in paged.js, WeasyPrint and Prince.
- Chrome and Firefox repeat a `position: fixed` block on every printed page. Safari is unreliable. If page furniture must be exact, add paged.js or generate the PDF outside the browser.
- Otherwise, page numbers come from the browser's own header/footer option, and the print instructions tell the user to switch it on. Do not pretend CSS is doing it.

## Page breaks

```css
h2, h3 { break-after: avoid; }
tr, .signature, .totals { break-inside: avoid; }
thead { display: table-header-group; }
.section-keep { break-inside: avoid; }
```

- Never break a signature block, a totals row, a single table row, or the letter's closing line away from its signature.
- A long table repeats its `thead` on every page and repeats the document reference in the footer.
- An empty page after the last block is a bug: check for a trailing margin on the last element.

## Letters

- Structure: letterhead, reference and date, addressee block, subject line (bold, no full stop), body paragraphs, closing, signature block, footer.
- Subject line: 12pt 600, one line if possible, never truncated.
- Signature block: 45mm tall, name, job title, signature line 50mm wide, and a 40×40mm clear area for a stamp at the inline-start. Name and title come from Settings or the signatory's employee record, never typed into the template.
- The body measure is 90-110mm per line at 10.5pt for A4 with these margins; keep paragraphs under 8 lines.
- Leave requests, missions and loans print from their record, so the numbers on paper are the numbers in the system. No re-typing.

## Payslips

- Header: company, "قسيمة راتب" plus the month and year in words, employee name, employee code, department, job title, hire date, bank line if the client wants it.
- Two tables: earnings (البدلات والمكافآت) and deductions (الاستقطاعات), each with a totals row. `thead` repeats; no row splits across pages.
- Net pay block: label, amount in figures, and optionally the amount in words (تفقيط). If تفقيط is on, the function must be tested against at least these values: 1, 2, 3, 10, 11, 99, 100, 101, 200, 1000, 2000, 11000, 100000, and a value with halalas. Arabic dual and plural forms are where these functions break, and a wrong word on a payslip is a visible payroll error.
- Confidentiality line at the foot: "هذه القسيمة سرية وتخص الموظف المذكور أعلاه."
- Batch printing: one payslip per page, one employee per page, and a permission check before generating the batch. Never print a page for a record the current user cannot open.

## Reports

- Every printed report carries: title, the filter summary as one line, the generation date and time, and the user who generated it.
- Totals row on the last page and under each page's table, labelled "إجمالي الصفحة" and "الإجمالي العام".
- The filter UI, pagination controls, row menus and the app chrome never print.

## What must never print

App navigation, sidebar, filter controls, pagination ("عرض 1-25 من 340"), tooltips, focus rings, hover states, empty columns, internal notes, draft watermarks that were not requested, another employee's data, the developer's or builder's name, and any URL of the internal app.

## Test protocol

1. Print to PDF from Chrome, then Safari, then Firefox. Three files, compared.
2. Page count matches the content; no orphan page, no clipped letterhead, no body text inside the letterhead band.
3. `thead` repeated on page 2; signature block intact; totals row not split.
4. Read the PDF text with a text extractor: digits in the expected order, no reordered phone or IBAN, Arabic in logical order.
5. Greyscale print preview: nothing lost.
6. A4 measured in the PDF (210×297mm), margins as specified.
7. Print one real letter and one real payslip from the deployed system, not from a mock.

## Out of scope, stated so nobody assumes it

Print-house output (3mm bleed, crop marks, PDF/X, CMYK) is not supported by browser print. If the client ever needs a print house, that is a separate pipeline.
