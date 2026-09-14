# Product register

When design SERVES the product: app UIs, admin dashboards, settings panels, data tables, tools, authenticated surfaces, anything where the user is in a task.

## The product slop test

Not "would someone say AI made this." Familiarity is often a feature here. The test is: would a user fluent in the category's best tools (Linear, Figma, Notion, Raycast, Stripe come to mind) sit down and trust this interface, or pause at every subtly-off component?

Product UI's failure mode isn't flatness, it's strangeness without purpose: over-decorated buttons, mismatched form controls, gratuitous motion, display fonts where labels should be, invented affordances for standard tasks. The bar is earned familiarity. The tool should disappear into the task.

## Typography

- **One family is often right.** Product UIs don't need display/body pairing. A well-tuned sans carries headings, buttons, labels, body, data.
- **Fixed rem scale, not fluid.** Clamp-sized headings don't serve product UI. Users view at consistent DPI, and a fluid h1 that shrinks in a sidebar looks worse, not better.
- **Tighter scale ratio.** 1.125–1.2 between steps is typical. More type elements here than on brand surfaces; exaggerated contrast creates noise.
- **Line length still applies for prose** (65–75ch). Data and compact UI can run denser; tables at 120ch+ are fine.

## Color

Product defaults to Restrained. A single surface can earn Committed (a dashboard where one category color carries a report, an onboarding flow with a drenched welcome screen), but Restrained is the floor.

- State-rich semantic vocabulary: hover, focus, active, disabled, selected, loading, error, warning, success, info. Standardize these.
- Accent color used for primary actions, current selection, and state indicators only, not decoration.
- A second neutral layer for sidebars, toolbars, and panels (slightly cooler or warmer than the content surface).

## Layout

- Responsive behavior is structural (collapse sidebar, responsive table, breakpoint-driven columns), not fluid typography.

### Decide structure before enclosure

For a new layout or a critique about boxes, empty space, or weak hierarchy, state the user's
scan/compare/decide task and classify the information relationship before choosing components:

| Relationship | Starting structure | Reason to choose something else |
| --- | --- | --- |
| Repeated records with the same comparable attributes | Aligned table or list | Independent rich objects need different content or actions |
| Observations of one measure across time | Shared time series with current/previous/expected values | Different units or incomparable series need explicit separation |
| Many items, one examined at a time | Bounded list + selected detail | Simultaneous comparison is central, so keep comparison fields visible |
| Ordered events or steps | Timeline or sequence | No meaningful order exists; do not invent one |
| Self-contained object, scoped action, or independently changing state | Card/surface candidate | A shared section and inline state convey the same scope more clearly |
| Continuous explanation or briefing | Typographic sections | A warning, decision, or distinct interaction needs additional emphasis |

Component/API boundaries are implementation details, not visual grouping decisions. Card count
is not a quality score. For a substantial restructuring, compare the proposed structure with one
plausible alternative using the same real content; record the deciding task benefit, not a style slogan.

Use the lightest grouping treatment that remains clear in the actual layout:

- **Alignment + type + spacing:** related values share a baseline; labels sit closer to their values
  than to the next group. Section gaps differ from within-group gaps.
- **Rule:** separate adjacent sections, rows, or split panes when their limits remain ambiguous.
  Do not replace every box with four disconnected rules or a line under every label.
- **Surface/enclosure:** make an independent object's action scope, a distinct state, or a priority
  callout legible. Keep it when removing it creates uncertainty; do not flatten dialogs into the page.
- **Depth:** reserve elevation for actual overlapping layers. Radius describes the product's shape
  vocabulary; neither rounded nor square corners establish hierarchy by themselves.

Density means useful comparisons per viewport, not filling every pixel. Remove duplicated
headings, repeated card padding, oversized fixed heights, and orphaned columns before shrinking
type or taking away breathing room. Keep necessary labels, units, hit areas, focus indicators, and
readable contrast. For long prose, constrain the reading measure even in a full-width workspace.
Type hierarchy can use size, weight, line height, and position within one family; more fonts,
all-bold values, or increasingly faint captions are not substitutes for choosing priorities.

Verify the decision with real long content and 0/1/many records. Can the user find a target,
compare the relevant values, and open its evidence without avoidable scrolling or losing selection?
Inspect the rendered grouping with decorative borders/backgrounds temporarily suppressed in a
local preview, then restore any boundary needed for recognition. Preserve focus/selection/error
affordances throughout. Overflow-free rendering alone does not prove hierarchy or usability;
report inspection separately from measured user-test outcomes.

Evidence and contrary cases: [2026-09-10 research](encyclopedia/sources.md#2026-09-10--정보-관계와-경계의-사용).

## Components

Every interactive component has: default, hover, focus, active, disabled, loading, error. Don't ship with half of these.

- Skeleton states for loading, not spinners in the middle of content.
- Empty states that teach the interface, not "nothing here."
- Consistent affordances across the surface. Same button shape. Same form-control vocabulary. Same icon style.

## Motion

- 150–250 ms on most transitions. Users are in flow; don't make them wait for choreography.
- Motion conveys state, not decoration. State change, feedback, loading, reveal: nothing else.
- No orchestrated page-load sequences. Product loads into a task; users don't want to watch it load.

## Product bans (on top of the shared absolute bans)

- Decorative motion that doesn't convey state.
- Inconsistent component vocabulary across screens. If the "save" button looks different in two places, one is wrong.
- Display fonts in UI labels, buttons, data.
- Reinventing standard affordances for flavor (custom scrollbars, weird form controls, non-standard modals).
- Heavy color or full-saturation accents on inactive states.
- Modal as first thought. Modals are usually laziness. Exhaust inline / progressive alternatives first.

## Product permissions

Product can afford things brand surfaces can't.

- System fonts and familiar sans defaults (Inter, SF Pro, system-ui stacks).
- Standard navigation patterns: top bar + side nav, breadcrumbs, tabs, command palettes.
- Density. Tables with many rows, panels with many labels, dense information when users need it.
- Consistency over surprise. The same visual vocabulary screen to screen is a virtue; delight is saved for moments, not pages.
