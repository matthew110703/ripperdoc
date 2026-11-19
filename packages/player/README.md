# @ripperdoc-chrome77/player

Netwatch streaming player UI (HLS chrome, side panels, TV episode drawer). Built on Ripperdoc tokens and Tailwind utility classes.

## Styling model (important)

This package **does not ship CSS or Tailwind config**. It follows the same pattern as `@ripperdoc-chrome77/components`:

1. **Theme + tokens** — the host app must import foundation and at least one theme:

   ```css
   @import "@ripperdoc-chrome77/tokens/foundations.css";
   @import "@ripperdoc-chrome77/themes/obsidian.css";
   @import "@ripperdoc-chrome77/themes/luminous.css";
   ```

   Set `data-theme="obsidian"` or `data-theme="luminous"` on a root element (Netwatch uses `ThemeProvider` / layout).

2. **Tailwind v4 content scan** — utilities live in compiled `dist/*.js` and in `packages/player/src`. The host must include the player in `@source`, for example from `netwatch/src/app/globals.css`:

   ```css
   @import "tailwindcss";
   @source "../../../node_modules/@ripperdoc-chrome77/**/*.{js,ts,tsx}";
   @source "../../../.yalc/@ripperdoc-chrome77/**/*.{js,ts,tsx}";
   @source "../../../../ripperdoc/packages/**/*.{ts,tsx}";
   ```

3. **Design tokens in class names** — components use `var(--rd-color-primary, #b0c6ff)` (and similar) so they work once themes are loaded. Do not rely on Tailwind `theme()` colors for player chrome unless you mirror Ripperdoc semantic tokens in `@theme`.

4. **No `tailwindcss-animate`** — avoid `animate-in` / `slide-in-from-*` in this package; use core utilities (`transition-*`, `animate-spin`, etc.) so hosts without that plugin still render correctly.

## Peer / workspace deps

- `react`, `react-dom`
- Workspace: `@ripperdoc-chrome77/tokens`, `@ripperdoc-chrome77/themes`, `@ripperdoc-chrome77/utils`
- Runtime: `hls.js`, `lucide-react`, `class-variance-authority`, `motion` (motion is a dependency; player UI is primarily Tailwind + tokens today)

## Storybook

Player stories are **not** maintained in Ripperdoc Storybook (heavy HLS + iframe cost). Validate the player in **Netwatch** (`pnpm ds:link` then `pnpm dev`) on `/watch/...`.

## Build

```bash
pnpm build
pnpm typecheck
```
