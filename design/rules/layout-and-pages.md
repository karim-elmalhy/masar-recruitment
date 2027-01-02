# Layout and page composition

Adapted from: nexu-io/open-design `craft/laws-of-ux.md` and `craft/typography-hierarchy.md` (Apache-2.0); jakubkrehel/skills `better-layout` (MIT). Added for Masar: the app shell, record-page composition, list-page order and the density switch.

## Shell

- Sidebar: fixed, inline-start, 240px (64px collapsed), background `--sidebar`, text `--sidebar-fg`, active row `--sidebar-active` plus a 3px `--accent` bar on the inline-start edge and 600 weight. The active row never relies on the background alone (1.20:1).
- Header: 56px, sticky, `--surface`, 1px `--border` bottom. Holds page title, breadcrumb, one primary action, the user menu. Nothing else.
- Content: max-width 1440px, gutter 24px (16px under 768px), page top padding 24px.
- One scroll container per page. Never a page that scrolls inside a panel that scrolls inside the window.
- Skip link first in the DOM: "تخطَّ إلى المحتوى".

## Page order

Every module page follows this order, top to bottom: title and record count, filter bar, bulk-action bar (only when rows are selected), table or content, pagination. Do not put the primary action above the title, and do not stack two toolbars.

## Record page

- Header block: title = the record's own name (employee name, job title for a vacancy), subtitle = code, department, status chip. Actions aligned to the inline-end, primary first in DOM order.
- Tabs under the header, one row, horizontally scrollable on narrow screens. Tabs keep their order across reloads.
- Body: 2fr main column (the record's data, sections in a fixed order) and 1fr side column (summary, related records, activity). One column below 1200px, side column moves below.
- Long record: every section gets an anchor in a side index above 1440px only. Below that, sections stack and the page stays linear.
- Never nest a card inside a card. A section is a heading plus content; a card is a bordered surface for one group.

## Composition rules (from laws-of-ux)

- Group with space before you group with a line. Use `--space-6` between unrelated blocks; a divider only where space cannot carry the break.
- One primary action per screen. Secondary actions go into an overflow menu. Destructive actions sit apart from the rest and never share a row with the primary.
- Reading order is DOM order. In RTL, do not reverse anything with CSS or JS; direction does the work.
- Options: keep a decision set at seven or fewer visible choices. Above that, search or grouping, not a longer list.
- Progressive disclosure over density for settings: show the four settings people change, put the rest behind "إعدادات متقدمة".
- Nothing above the fold that is not the page's job. No welcome banners, no gradient hero, no illustration in the console.
- Empty is a design problem, not a copy problem. If a section has no content, remove it or state why it is empty.

## Density

Two densities, one per surface: compact (table rows 36px, cell padding 12px inline) for lists and tables, comfortable (48px rows, 16px padding) for forms, record pages and anything a person reads rather than scans. Expose it as a per-user preference in Settings; default compact for HR staff, comfortable for managers.

## Responsive

- 1280px and up: sidebar expanded, record page two columns, tables at full width.
- 1024-1279px: sidebar collapsed to icons, record page two columns, tables lose low-priority columns to the record page.
- 768-1023px: sidebar as a drawer, one column, tables scroll horizontally inside their own container with the identity column pinned.
- Under 768px: one column, 16px gutter, tables become stacked cards or a horizontal scroll region with a visible scroll affordance. Forms go full width; no field under 44px tall.
- Test 320px width and 200% zoom on every page you change. Content must not be lost and nothing may require horizontal page scroll.

## Never

- Reorder DOM to fix a visual order.
- Fix a crowded screen by shrinking the type below 13px.
- Hide the primary action behind a scroll on a long form; repeat it in a sticky footer bar instead.
