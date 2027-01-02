# Density and tables

Adapted from: carbon-design-system/carbon `DataTable` (Apache-2.0), alphagov/govuk-frontend table and error-summary patterns (MIT), uswds `usa-table` variants, jakubkrehel/skills `better-layout` (MIT). Added for Masar: RTL numeric alignment, the column-priority rule and the HR column set.

## Anatomy

Caption (may be visually hidden) → sticky header row → body → footer (pagination and totals). Selection checkbox in the leading column, identity in the first data column, row actions in a trailing menu, never more than one inline row action.

## Sizes

| Element | Compact | Comfortable |
| --- | --- | --- |
| Row height | 36px | 48px |
| Header height | 40px | 44px |
| Cell padding block | 6px | 10px |
| Cell padding inline | 12px | 16px |
| Font | 14px / 22 | 14px / 22 |

Header: `--surface-2`, 500 weight, `--muted` text, sticky on scroll. Zebra striping off; row separation is a 1px `--border` bottom. Hover `--surface-2`; selected `--accent-soft` with a 3px `--accent` inline-start marker.

## Column order in RTL

Identity first (inline-start, visual right), then attributes, then status, then actions (inline-end, visual left). DOM order stays logical; `dir` mirrors it. Never reverse a column list in JS.

## Numbers

- Every numeric cell: `dir="ltr"`, `font-variant-numeric: tabular-nums`, aligned to the inline-end of its cell (visual left in RTL) so decimal points line up. Never centre a number.
- Money: `1,250.00 ر.س` or the currency token from Settings, digits LTR, currency label after the number in reading order, `white-space: nowrap`.
- Counts and percentages: same alignment. Percentages keep one decimal place across the whole column or none at all, never a mix.
- Negative values carry a minus and a `--danger` colour only when the sign is a problem (a deduction). Otherwise plain text.
- Dates: `DD/MM/YYYY`, Western digits, `dir="ltr"`, tabular. Never relative time ("منذ 3 أيام") inside a data table; relative time is for activity feeds only, and switches to absolute after 7 days.

## Text

- Text cells align to start. Status chips align to start too, except in a dedicated status column, which aligns to the inline-end and stays narrow.
- Names: one line, ellipsis, full value in `title` and in the record page. Never truncate a status, a date, a money value or an error.
- Arabic and Latin in one cell: wrap the Latin run in `<bdi>` so the surrounding direction does not rearrange it.

## Sorting, filtering, paging

- Sortable headers are buttons with `aria-sort` on the `th`. Default sort stated in the header area ("مرتب حسب: التاريخ، الأحدث أولًا").
- Filter bar sits above the table, fields aligned to the inline-start, 3-4 visible filters plus "عوامل تصفية أخرى". Active filters appear as removable chips with "مسح الكل". Filter state is written to the URL query so a filtered view can be shared and reloaded.
- Pagination: page size 25 / 50 / 100, label "عرض 1-25 من 340", filters preserved across pages. Never infinite scroll on an HR record list.
- Totals row for money and counts when the table is a report; sticky to the bottom of the table, not the viewport.

## Bulk actions

Appear only when rows are selected, state the count ("تم تحديد 8 موظفين"), list at most three actions plus an overflow, destructive last and confirmed with a summary of exactly what will change. Selection survives paging; show "تحديد كل النتائج (340)" when it does.

## Empty, loading, error

Inside the table body, not as a separate page: a headline, one sentence, one action. Arabic defaults in `state-coverage.md`. Loading shows skeleton rows at the real row height, never a spinner over a blank area.

## Density rule

If a table needs horizontal scroll at 1280px, remove columns before shrinking type. The columns that move to the record page: everything optional, everything long, everything that is read once rather than compared.

## Export and print

Export the current filter, not the whole sheet: CSV and PDF, filename carrying the filter summary and date. On print: `thead` repeats, sticky positioning off, row menus and selection hidden, the filter UI replaced by a one-line filter summary, zebra off, 9pt type, 0.75pt rules.
