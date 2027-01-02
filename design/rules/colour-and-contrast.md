# Colour and contrast

Adapted from: nexu-io/open-design `craft/color.md` (Apache-2.0) and vercel-labs/web-interface-guidelines (MIT) for the contrast gates. The Masar palette and every ratio below were computed for this file with the WCAG 2.x relative luminance formula.

## Layers

Neutrals 70-90% of pixels, accent 5-10%, semantic 0-5%, effects under 1%. If a screen feels loud, the accent share is over budget, not the palette.

## Accent discipline

At most two visible uses of `--accent` per screen: typically one selected row or chip plus one primary button. Links count as accent; if there is a primary button on the same screen, demote links to `--fg` with an underline. Focus rings count; they are allowed and not rationed, because removing them is an accessibility failure.

## Gates, not goals

| Pair | Minimum | Masar value |
| --- | --- | --- |
| Body text on background | 4.5:1 | `--fg` on `--bg` 16.01:1 |
| Secondary text on surface | 4.5:1 | `--muted` 6.36:1 |
| Large text (18px+ or 14px bold) | 3:1 | `--accent` on surface 4.99:1 |
| Control boundary vs adjacent surface | 3:1 | `--border-strong` 3.87:1; `--border` is 1.28:1 and is decorative only |
| Focus ring vs adjacent surface | 3:1 | `--accent` 4.99:1 on light; `--accent-300` 8.46:1 on the sidebar, because olive on graphite is 3.34:1 |
| Chip text on its tint | 4.5:1 | `--accent-700` on `--accent-soft` 5.94:1; plain `--accent` there is 4.40:1 and fails |

## Status

Status is colour plus Arabic label plus icon, never colour alone.

| Status | Token | Arabic |
| --- | --- | --- |
| Success, completed, approved | `--success` on `--success-soft` | مكتمل، معتمد، ناجح |
| Warning, pending, expiring | `--warn` on `--warn-soft` | بانتظار الاعتماد، تنبيه |
| Error, rejected, absent | `--danger` on `--danger-soft` | مرفوض، متأخر، غائب |
| Informational, in progress | `--info` on a 6% tint of it | قيد التنفيذ، جديد |

Success is a cooler teal, not green, because the olive accent and a green success chip are confusable at 12px. Never use `--accent` for success, and never use `--danger` for anything that is not an error or a destructive action.

## Selected, hover, focus

- Hover: `--surface-2` on rows, `--accent-700` on text links.
- Selected row: `--accent-soft` background plus a 3px `--accent` marker at the inline-start edge. The tint alone is 1.05:1 against white; the marker carries the state.
- Focus: 2px solid `--accent`, 2px offset, `:focus-visible` only. Never `outline: none` without a replacement.
- Disabled: `--muted` text at 45% opacity on `--surface-2`, `cursor: not-allowed`, and the reason in a `title`. Never a disabled control that looks enabled.

## Dark surfaces

The sidebar is the only dark surface. Text is `--sidebar-fg` (13.74:1), secondary `--sidebar-muted` (7.37:1), the active row is `--sidebar-active` plus the accent bar plus 600 weight. Do not build a second dark theme.

## Never

- Pure black on pure white.
- Colour as the only difference between two states.
- A gradient, a glow, or a coloured shadow.
- A brand colour used for body text at a shade that fails 4.5:1; darken to the 700 shade for text and keep the bright one for fills.
- Red for a number that is merely negative.

## Verification

Once per release, sample the eight token pairs in DESIGN.md with a contrast checker and record the result. If a pair fails, fix the token, not the screen.
