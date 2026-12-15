# Vibe Craft — Agent Rules

Before building or changing UI, read the extracted taste canvases in `taste/rauno-home/index.html` (landing reel) and `taste/rauno-craft/index.html` (craft grid): their `:root` values, header rules, and component pieces.

## Starter Stack (Zero-Config Default)
- **Runtime & Package Manager:** Bun (`bun install`, `bun run`, `bun.lock` — never `npm`)
- **Build & Style:** Vite + React 19 + Tailwind CSS v4 (`@tailwindcss/vite`)
- **Motion:** `motion` (`motion/react`) + `react-use-measure`
- **Utilities & UI:** `clsx` + `tailwind-merge` (`src/lib/cn.ts`), `lucide-react`, `sonner`
- **Quality Gates:** `oxlint`, `oxfmt`, `tsc --noEmit`, `knip` (on-demand), GitHub Actions

## Verification-Driven Workflow (No Mandatory Vitest)
1. **Define acceptance criteria** before editing (what looks/behaves right).
2. **Implement** the change cleanly.
3. **Fast static gate:** run `bun run check` (`oxlint` + `oxfmt --check` + `tsc --noEmit`).
4. **Real verification by change type:**
   - UI style → browser screenshot check
   - Page interaction → live browser interaction & state check
   - Refactor / cleanup → `bun run audit:dead` (`knip`) + `bun run build` + visual regression
5. **Only add Vitest** if introducing high-risk stateful algorithms or complex state machines.

## Adding a New Interactive Demo (Single Source of Truth)
1. Create a self-contained folder `src/demos/<slug>/index.tsx` exporting a React component.
2. Register exactly one entry in `src/demos/registry.ts` conforming to `CraftDemo`.
3. Never hardcode demo cards or routes in `App.tsx` — Reel, Craft Grid, category filters, and Playground Modal all derive from `CRAFT_DEMOS`.

## Adding a New Visual Style (Style Specimen & Agent Dictionary)
1. Save compressed specimen image(s) (≤ 250 KB each) under `public/assets/styles/<id>*.jpg`.
2. Add one entry to `public/styles/catalog.json` (`id`, `name`, `intro`, `palette`, `principles`, `promptRecipe`, `specimens`).
3. Both the `Styles` gallery (`src/components/StylesGallery.tsx`) and external Agents read `public/styles/catalog.json` as the Single Source of Truth.

## Rule Enforcement Table

| Rule | Enforced By |
| :--- | :--- |
| Use Bun exclusively (`bun install` / `bun run`), never `npm` or `package-lock.json` | `package.json` `packageManager` + `preinstall` guard (fails `npm install`) |
| Keep every asset in `public/assets/` <= 250 KB and bundle fonts locally (no Google Fonts) | `bun run check:assets` (`scripts/check-assets.mjs`) in `bun run check` & CI |
| Viewport-gate exhibit cards (`IntersectionObserver`) and keep visited views warm | `src/components/ExhibitCard.tsx` & `src/App.tsx` architecture |
| Zero lint warnings and consistent formatting across `src/` | `bun run check` (`oxlint --deny-warnings` + `oxfmt --check`) & `.github/workflows/ci.yml` |
| All demos conform to `CraftDemo` and no unused locals/params | `bun run typecheck` (`strict`, `noUnusedLocals`, `noUnusedParameters`) & CI |
| No unused files, exports, or dead dependencies after refactors | `bun run audit:dead` (`knip`, run on demand) |
| Respect reduced motion on looping or spring demos | `motion/react` `MotionConfig reducedMotion="user"` at app root |
| Match `rauno.me` / `rauno.me/craft` design tokens | `src/index.css` `@theme` & `taste/` canvases |
