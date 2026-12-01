# @ripperdoc-chrome77/components

## 1.5.2

### Patch Changes

- Refine `MediaCard` hover UX across vertical (`poster`/`ranked`) and widescreen (`backdrop`) variants: show vertical details on hover/focus-within only, move `year` to the end after rating, and style the rating as a bold amber glass pill with smooth hover reveal micro-motion.

## 1.5.1

### Patch Changes

- Center vertical `MediaCard` (`poster` and `ranked`) titles in the card body and place `year` immediately left of `★ rating` at the bottom-right to avoid rank-number overlap.

## 1.5.0

### Minor Changes

- feat(components): add accessible Select dropdown, crawlable MediaCard anchors, and surface refinements
  
  - Add accessible, keyboard-navigable `Select` dropdown component (`combobox`/`listbox` ARIA roles, `--rd-*` theme tokens, motion transitions, outside-click dismiss, and hidden scrollbars).
  - Add crawlable `href` anchor support to `MediaCard` (`<motion.a>`) while preserving SPA click handlers.
  - Enhance `MediaRail`, `ServerSelector`, `ThemeSwitcher`, `Button`, `Badge`, and `MotionProvider` SSR hydration safety.

### Patch Changes

- Updated dependencies
- Updated dependencies
- Updated dependencies
  - @ripperdoc-chrome77/themes@1.4.0
  - @ripperdoc-chrome77/tokens@1.5.0
  - @ripperdoc-chrome77/utils@1.4.0

## 1.4.0

### Minor Changes

- chore(release): bump package versions (minor)

### Patch Changes

- Updated dependencies
  - @ripperdoc-chrome77/themes@1.3.0
  - @ripperdoc-chrome77/tokens@1.4.0
  - @ripperdoc-chrome77/utils@1.3.0

## 1.3.0

### Minor Changes

- chore(release): bump package versions (minor)

### Patch Changes

- Updated dependencies
  - @ripperdoc-chrome77/themes@1.2.0
  - @ripperdoc-chrome77/tokens@1.3.0
  - @ripperdoc-chrome77/utils@1.2.0

## 1.2.0

### Minor Changes

- Minor version bump across design system packages in preparation for publishing.

### Patch Changes

- Updated dependencies
  - @ripperdoc-chrome77/tokens@1.2.0
  - @ripperdoc-chrome77/themes@1.1.0
  - @ripperdoc-chrome77/utils@1.1.0

## 1.1.0

### Minor Changes

- feat(motion): introduce unified motion system, primitives, and button loading fix
  
  - **@ripperdoc-chrome77/tokens**:
    - Add centralized motion tokens (`durations`, `easings`, `springs`, `transitions`).
    - Add foundations CSS support for `[data-motion-disabled]`, `[data-reduced-motion]`, and `@keyframes rd-spin`.
  - **@ripperdoc-chrome77/components**:
    - Integrate `motion/react` (v13) with global `MotionProvider` and hooks (`useMotionConfig`, `useReducedMotion`, `useIsMotionEnabled`).
    - Add 7 declarative motion primitives (`MotionBox`, `Fade`, `Slide`, `Scale`, `Collapse`, `Stagger`, `Attention`) and 18 typed animation presets.
    - Enable interactive spring motion by default across `Button`, `Card`, and `Badge` with per-component opt-out (`motion={false}`).
    - Fix `Button` loading state: render 60fps animated spinner while preserving button label and dimensions.
    - Add interactive Storybook showcases for Motion System and Button Loading States.

### Patch Changes

- Updated dependencies
  - @ripperdoc-chrome77/tokens@1.1.0

## 1.0.0

### Patch Changes

- chore(release): bump package versions (patch)
- Updated dependencies
  - @ripperdoc-chrome77/themes@1.0.0
  - @ripperdoc-chrome77/tokens@1.0.0
  - @ripperdoc-chrome77/utils@1.0.0
