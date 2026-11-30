# Crafted family contract

You are implementing one batch of the CRAFTED ATLAS specimen system. The site will contain 65 families × 5 behaviours × 2 materials = 650 crafted editions. Your batch is listed in `docs/FAMILY_BATCHES.md`.

## Read first

- `scripts/family-matrix.mjs` — the 65 families, their 5 behaviour keys, 2 materials, descriptions.
- `src/crafted/families/actions-button/` — the exemplar. Match its level of finish.
- `src/crafted/types.ts`, `src/crafted/Stage.tsx`, `src/crafted/Stage.module.css`, `src/crafted/hooks.ts`, `src/crafted/materials.ts`.
- `src/crafted/families/<your-family>/meta.json` — generated metadata for each family. **Do not edit it.**

## What to produce

For each assigned family, create exactly:

```
src/crafted/families/<family-id>/index.tsx
src/crafted/families/<family-id>/index.module.css
```

`index.tsx` must default-export a React component with the `CraftedProps` signature:

```tsx
import type { CraftedProps } from '../../types';

export default function Family({ variant, tone, reduced, seed }: CraftedProps) {
  // variant is one of meta.behaviors[].key; tone is one of meta.materials[].key
}
```

The component is rendered inside `<Stage tone={tone}>` (the Stage supplies the background, HUD, padding and CSS variables). Fill the stage with a **complete small composition**, not a lone control on an empty page. Use real Chinese content appropriate to the family.

## The five behaviours must be genuinely different

Do not merely recolour one control five times. Each behaviour key must change structure, interaction or motion. Example from Button: solid (press), outline (hover invert), magnetic (pointer attraction), hold (0.9s press with progress), split (two halves separate). Apply the same ambition to your families.

The two materials are already set per family. They are delivered through CSS variables; do **not** branch on `tone` in TSX and do **not** hardcode hex colours. Use:

| variable | use |
|---|---|
| `--c-bg` / `--c-bg-2` | stage background (Stage already uses) |
| `--c-fg` / `--c-muted` | text |
| `--c-line` | hairlines, borders |
| `--c-surface` / `--c-surface-2` | raised or inset surfaces |
| `--c-accent` / `--c-accent-fg` | the single signal colour and its text |
| `--c-radius` | corner treatment |
| `--c-shadow` | shadow |
| `--c-font` / `--c-display` | body / display face |

For translucency use `color-mix(in srgb, var(--c-fg) 12%, transparent)` or `rgb(from var(--c-fg) r g b / 0.12)`, not raw hex. For images, use CSS gradients or inline SVG; do not fetch remote images.

## Quality bar

- Desktop composition at 640×400 and 1280×800; must also hold at 390px wide. Use `clamp()`, percentages, and max-widths. No horizontal overflow.
- Keyboard: every interactive control is a real `<button>`, `<input>`, `<a>`, or has `role` + tabIndex + key handling. Visible focus is inherited.
- Touch: no hover-only essential action. Provide press/tap paths.
- Reduced motion: respect `reduced`; disable continuous/looping motion and large spring movement. CSS also has a global reduced-motion rule.
- Continuous animations must pause or become static when `reduced` (or when the document is hidden, if you use rAF).
- No new dependencies. You may use `react`, `motion/react` (already installed), or plain CSS/SVG/canvas.
- No WebGL in family specimens (the hero owns WebGL). Canvas 2D is allowed for surface/motion families.
- Avoid remote assets, external fonts, and localStorage.
- Keep each family under ~300 lines TSX + ~300 lines CSS.
- No lorem ipsum, no English placeholder copy. Use specific Chinese content.

## Test your work

The dev server is already running at `http://127.0.0.1:4179`. Do not start another one.

```bash
node scripts/shot-test.mjs 'http://127.0.0.1:4179/craft-preview.html?id=crafted--<family>--<behaviour>--<material>&capture=1' /tmp/<family>.png
```

Check the status printed by the script is `"status":"mounted"` and open the PNG. Test at least one behaviour per family and one at 390px width by editing the viewport in the script (or use Playwright directly). Fix blank, overflowing, or broken states before reporting.

Run `pnpm exec tsc --noEmit` from the repo root. It must report no errors caused by your files. Do not run `pnpm install`, do not edit `package.json`, `vite.config.ts`, shared files, other families, or generated data.

## Report

Reply with:

1. Batch number and the five family ids.
2. Files created.
3. The screenshot paths you checked and the status string.
4. Any family/behaviour that is intentionally simplified and why.
5. Typecheck result.

Keep the report short. The lead will integrate and review the screenshots.
