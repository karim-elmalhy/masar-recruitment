# Motion

Adapted from: Jakubantalik/transitions.dev `skills/transitions-dev` and `skills/transitions-polish` (custom licence: free personal and commercial use, modification and shipping to users; the library itself may not be redistributed as a competing product), plus emilkowalski/skills `emil-design-eng` (MIT) for the decision rules and nexu-io/open-design `craft/animation-discipline.md` (Apache-2.0). Added for Masar: the recipe map, the duration cap, and the RTL direction rules.

## The gate (decide before you animate)

Motion exists to explain a change of state, position or hierarchy. If nothing changed that a user needs to track, there is no animation. Two failure modes, and the first is worse: animating something that should not animate, and animating the right thing with the wrong ingredients.

Do not present motion options to the user. Make the call.

## Implementation layer

transitions.dev ships 54 drop-in CSS transitions under `t-*` selectors with semantic custom properties, documented HTML hooks, and a `prefers-reduced-motion` guard in every snippet. Copy the recipe you need into the project's own CSS; do not add the site, the CLI or the Refine panel to the build.

Their token scale (`_root.css`):

| Token | Value |
| --- | --- |
| `--duration-stagger` | 40ms |
| `--duration-micro` | 80ms |
| `--duration-quick` | 150ms |
| `--duration-fast` | 250ms |
| `--duration-medium` | 350ms |
| `--duration-slow` | 400ms |
| `--ease-smooth-out` | `cubic-bezier(0.22, 1, 0.36, 1)` |
| `--ease-out` / `--ease-in-out` | browser defaults |
| `--ease-bounce` / `--ease-bounce-strong` | spring, see recipes |

Project cap: in the console, nothing runs longer than `--duration-fast` (250ms). `--duration-medium` and `--duration-slow` are for the public careers page only. `--ease-bounce` and `--ease-bounce-strong` are not used on HR data at all.

## Recipe map

| Masar surface | Recipe |
| --- | --- |
| Row action menu, filter menu, user menu | 05 menu dropdown |
| Confirm delete, add employee, any modal | 06 modal |
| Record side panel, mobile filter sheet | 44 drawer / sheet |
| Save and sync feedback | 22 toast |
| Record page tabs, payroll tabs | 16 tabs sliding |
| Table first load | 14 skeleton reveal |
| Focus ring on inputs and buttons | 41 focus ring |
| Payroll run, bulk import progress | 45 progress bar |
| Table sort | 54 table sort reorder |
| Active filter chips | 47 chip add and remove |
| Checkbox, radio, toggle in forms | 25, 43, 27 |
| Submit button in flight | 40 button loading |
| Pagination | 50 pagination |
| CV and document upload | 51 file dropzone |

Not used in this project, whatever the recipe says: shimmer text (15), matrix loader (31), card tilt (19), magnetic slider (38), like button (23), rating stars (52), carousel (49), avatar group hover (11), AI thinking and reasoning streams (28, 29, 30), animated number pop-ins and counters (02, 26, 36), error shake (12). A payroll form does not shake, and a count of employees does not count up.

## Policy on top of the recipes

- Durations come from the token table, not from a literal in the recipe. If a recipe's literal differs, map by usage, not by nearest number, and record the mapping in DESIGN.md.
- Properties: `transform` and `opacity` only. Never animate `width`, `height`, `top`, `left`, `margin`, `box-shadow` or table layout.
- Exits are faster than entrances (open 150ms, close 80-100ms) and use ease-in.
- Optimistic toggle: the switch changes immediately, the write happens in the background, a failure reverts within 400ms with "لم يُحفظ التغيير" plus retry.
- Toasts: 4 seconds, dismissible, never the only channel for an error that blocks work.
- Save state text goes in an `aria-live="polite"` region; no spinner beside a label that changes width.

## Direction in RTL

The recipes assume LTR geometry. In this project:

- A drawer or sheet enters from the inline-end, not the right.
- A toast enters from the inline-end bottom.
- A progress bar fills from the inline-start.
- Slide and stagger directions follow the reading direction; reverse the translate axis for `dir="rtl"`.
- A spinner is direction-neutral. Do not mirror it.
- Origin-aware popovers keep `data-origin` anchored to the trigger; mirror the origin values when the trigger is at the inline-start.

## Reduced motion

Every copied recipe keeps its `prefers-reduced-motion` guard. Where a guard is missing, add one: no transforms, cross-fade 0-80ms, static skeletons, no shimmer, no parallax. Loading still has to look like loading.

## Verification

Per changed screen: open and close each surface with the keyboard, watch for layout shift, run with `prefers-reduced-motion: reduce`, and check the RTL mirror. Grep for literal durations in the CSS that do not reference a token.
