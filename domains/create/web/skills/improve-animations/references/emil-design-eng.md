# Emil Kowalski design-engineering reference

Judgment criteria for UI polish and motion, distilled from Emil Kowalski's design engineering writing ([emilkowal.ski](https://emilkowal.ski/)). Reference material for `improve-animations` and `review-animations`; the exact audit values live in [../AUDIT.md](../AUDIT.md) and `review-animations/STANDARDS.md`.

**Property priority.** UI default = `transform` / `opacity`. Material effects (blur, backdrop-filter, clip-path, mask, shadow/glow) are used only when they follow impeccable's materials contract (`impeccable/reference/materials.md`).

## Review format

When reviewing UI code, output one markdown table with `| Before | After | Why |` columns, one row per issue. Never a list with "Before:" / "After:" on separate lines.

| Before | After | Why |
| --- | --- | --- |
| `transition: all 300ms` | `transition: transform 200ms ease-out` | Specify exact properties; avoid `all` |
| `transform: scale(0)` | `transform: scale(0.95); opacity: 0` | Nothing in the real world appears from nothing |
| `ease-in` on dropdown | `ease-out` with custom curve | `ease-in` feels sluggish; `ease-out` gives instant feedback |
| No `:active` state on button | `transform: scale(0.97)` on `:active` | Buttons must feel responsive to press |
| `transform-origin: center` on popover | `transform-origin: var(--radix-popover-content-transform-origin)` | Popovers scale from their trigger (modals stay centered) |

## Animation decision framework

Answer in order before writing any animation.

### 1. Should this animate at all?

| Frequency | Decision |
| --- | --- |
| 100+ times/day (keyboard shortcuts, command palette toggle) | No animation. Ever. |
| Tens of times/day (hover effects, list navigation) | Remove or drastically reduce |
| Occasional (modals, drawers, toasts) | Standard animation |
| Rare/first-time (onboarding, feedback forms, celebrations) | Can add delight |

Never animate keyboard-initiated actions — repeated hundreds of times daily, animation makes them feel slow and disconnected. Raycast has no open/close animation; that is the optimal experience.

### 2. What is the purpose?

Valid purposes: spatial consistency (toast enters and exits the same direction), state indication (morphing button), explanation (marketing animation showing a feature), feedback (press scale), preventing jarring changes (elements appearing/disappearing with no bridge). "It looks cool" on something seen often → don't animate.

### 3. Easing

- Entering or exiting → `ease-out`
- Moving/morphing on screen → `ease-in-out`
- Hover/color change → `ease`
- Constant motion (marquee, progress bar) → `linear`
- Default → `ease-out`

Built-in CSS easings are too weak. Use custom curves:

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);        /* strong ease-out for UI */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);    /* strong ease-in-out for on-screen movement */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);     /* iOS-like drawer curve (Ionic) */
```

Never `ease-in` on UI: it delays the initial movement, the moment the user watches most. Stronger variants of standard curves: [easing.dev](https://easing.dev/), [easings.co](https://easings.co/).

### 4. Duration

| Element | Duration |
| --- | --- |
| Button press feedback | 100–160ms |
| Tooltips, small popovers | 125–200ms |
| Dropdowns, selects | 150–250ms |
| Modals, drawers | 200–500ms |
| Marketing/explanatory | Can be longer |

UI animations stay under 300ms.

### Perceived performance

- A fast-spinning spinner makes loading feel faster at the same load time.
- A 180ms select feels more responsive than a 400ms one.
- Instant tooltips after the first is open (skip delay + animation) make a toolbar feel faster.
- `ease-out` at 200ms feels faster than `ease-in` at 200ms.

## Springs

Use for drag with momentum, "alive" elements (Dynamic Island), interruptible gestures, decorative mouse-tracking.

- Mouse-driven values: interpolate with `useSpring` (Motion) instead of updating instantly — `useSpring(mouseX * 0.1, { stiffness: 100, damping: 10 })`. Only for decoration; on a functional graph (e.g. banking), no animation is better.
- Config, Apple-style (recommended): `{ type: "spring", duration: 0.5, bounce: 0.2 }`. Physics: `{ type: "spring", mass: 1, stiffness: 100, damping: 10 }`.
- Bounce subtle (0.1–0.3); avoid in most UI, use for drag-to-dismiss and playful interactions.
- Springs keep velocity when interrupted; CSS keyframes restart from zero.

## Component principles

- **Press feedback**: `transform: scale(0.97)` on `:active`, `transition: transform 160ms ease-out`. Subtle range 0.95–0.98, any pressable element.
- **Never `scale(0)`**: start from `scale(0.9)` or higher, with `opacity: 0`.
- **Origin-aware popovers**: `transform-origin: var(--radix-popover-content-transform-origin)` (Radix) or `var(--transform-origin)` (Base UI). Modals are exempt — keep `center`.
- **Tooltips**: delay the first; once one is open, adjacent tooltips open instantly (`.tooltip[data-instant] { transition-duration: 0ms; }`). Base: `transition: transform 125ms ease-out, opacity 125ms ease-out`, starting/ending style `opacity: 0; transform: scale(0.97)`.
- **Transitions over keyframes** for anything triggered rapidly (toasts, toggles) — transitions retarget mid-animation, keyframes restart.
- **Blur to mask crossfades**: when two overlapping states show through despite tuning, add `filter: blur(2px)` during the transition (e.g. button content `transition: filter 200ms ease, opacity 200ms ease`, transitioning state `blur(2px)` + `opacity: 0.7`). Keep blur under 20px (expensive, especially Safari). Material-effect rule above applies.
- **Entry with `@starting-style`**: `opacity: 0; transform: translateY(100%)` inside `@starting-style`, settled state with `transition: opacity 400ms ease, transform 400ms ease`. Fallback: `data-mounted` attribute set in `useEffect`.

## Transforms

- `translateY(100%)` moves by the element's own height (Sonner toasts, Vaul drawer). Prefer percentages over hardcoded pixels.
- `scale()` scales children too (font, icons) — intended.
- 3D: `rotateX/Y` + `transform-style: preserve-3d` for orbit, flip, depth without JS.
- `transform-origin` defaults to center; set it to where the trigger lives.

## clip-path

`clip-path: inset(top right bottom left)` — each value eats in from that side.

- **Hold-to-delete**: colored overlay `clip-path: inset(0 100% 0 0)`; on `:active` → `inset(0 0 0 0)` over 2s linear; release snaps back 200ms ease-out; add `scale(0.97)` press feedback.
- **Tabs color transition**: duplicate the tab list, style the copy as active, clip it to the active tab, animate the clip on change.
- **Scroll reveal**: `inset(0 0 100% 0)` → `inset(0 0 0 0)` on viewport entry (`IntersectionObserver` or `useInView` with `{ once: true, margin: "-100px" }`).
- **Comparison slider**: overlay two images, clip the top with `inset(0 50% 0 0)`, drive the right inset from drag position.

## Gestures and drag

- **Momentum dismissal**: `velocity = Math.abs(swipeAmount) / elapsedMs`; dismiss if distance ≥ threshold **or** velocity > ~0.11.
- **Damping at boundaries**: past the natural limit, the more the user drags the less the element moves — friction instead of a hard stop.
- **Pointer capture** once dragging starts, so drag continues outside element bounds.
- **Multi-touch protection**: ignore additional touch points after drag begins (`if (isDragging) return;`).

## Performance

- Animate `transform` and `opacity` by default; `padding`/`margin`/`height`/`width` trigger layout, paint, composite.
- CSS variables inherit: updating `--swipe-amount` on a parent recalcs all children. Set `element.style.transform` directly.
- Framer Motion `x`/`y`/`scale` shorthands are not hardware-accelerated (rAF, main thread). Use `animate={{ transform: "translateX(100px)" }}`. (Vercel dashboard tabs dropped frames with shared layout animations during page loads; CSS animations fixed it.)
- CSS animations run off the main thread and stay smooth under load: CSS for predetermined motion, JS for dynamic/interruptible motion.
- WAAPI gives JS control at CSS performance: `element.animate([...], { duration, fill: 'forwards', easing: 'cubic-bezier(0.77, 0, 0.175, 1)' })`.

## Accessibility

- `prefers-reduced-motion`: fewer and gentler, not zero. Keep opacity/color transitions that aid comprehension; drop movement. JS: `useReducedMotion()` and branch transform values (`closedX = shouldReduceMotion ? 0 : '-100%'`).
- Gate hover motion: `@media (hover: hover) and (pointer: fine)` — touch fires hover on tap.

## Component-building principles (Sonner)

- Good defaults matter more than options; most users never customize.
- Handle edge cases invisibly: pause toast timers when the tab is hidden, fill gaps between stacked toasts with pseudo-elements to keep hover, capture pointer events during drag.
- Transitions, not keyframes, for dynamic UI.
- **Cohesion**: easing and duration fit the component's personality. Sonner is slightly slower than typical UI and uses `ease` rather than `ease-out` to feel elegant. Playful can be bouncier; a professional dashboard stays crisp and fast.
- **Opacity + height** in entering/exiting lists is trial and error — adjust until it feels right.
- **Asymmetric timing**: slow where the user is deciding (hold-to-delete 2s linear), fast where the system responds (release 200ms ease-out).

## Stagger

30–80ms between items; longer feels slow. Stagger is decorative — never block interaction while it plays.

```css
.item { opacity: 0; transform: translateY(8px); animation: fadeIn 300ms ease-out forwards; }
.item:nth-child(2) { animation-delay: 50ms; }
.item:nth-child(3) { animation-delay: 100ms; }
@keyframes fadeIn { to { opacity: 1; transform: translateY(0); } }
```

## Debugging

- Slow motion: raise duration 2–5× or use the DevTools animation inspector. Check colors crossfade cleanly, easing doesn't start/stop abruptly, `transform-origin` is right, coordinated properties stay in sync.
- Frame-by-frame in the Chrome DevTools Animations panel.
- Real devices for touch/gestures (USB + Safari remote devtools; Xcode Simulator as fallback).
- Review with fresh eyes the next day.

## Review checklist

| Issue | Fix |
| --- | --- |
| `transition: all` | Exact properties: `transition: transform 200ms ease-out` |
| `scale(0)` entry | `scale(0.95)` with `opacity: 0` |
| `ease-in` on UI | `ease-out` or custom curve |
| `transform-origin: center` on popover | Trigger location / Radix or Base UI variable (modals exempt) |
| Animation on keyboard action | Remove entirely |
| Duration > 300ms on UI | 150–250ms |
| Hover animation without media query | `@media (hover: hover) and (pointer: fine)` |
| Keyframes on rapidly-triggered element | CSS transitions |
| Framer Motion `x`/`y` under load | `transform: "translateX()"` |
| Same enter/exit speed on deliberate actions | Slow deliberate phase, fast release (e.g. 2s / 200ms) |
| Elements all appear at once | 30–80ms stagger |
