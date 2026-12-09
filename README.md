# Vibe Craft

Minimal interactive frontend showcase & motion lab, styled from the extracted taste canvas in `taste/rauno-craft/index.html`.

## Quick Start

```bash
bun install
bun run dev
```

## Out-of-the-Box Stack
- **Vite + React 19 + Tailwind CSS v4** (`@tailwindcss/vite`)
- **Motion** (`motion/react`) + **react-use-measure**
- **clsx + tailwind-merge** (`src/lib/cn.ts`)
- **lucide-react** + **sonner**

## Adding a New Demo (2 Steps)
1. Create `src/demos/<slug>/index.tsx` exporting a React component.
2. Add one entry to `CRAFT_DEMOS` in `src/demos/registry.ts`.

## Build & Deploy
`bun run build` outputs a static bundle in `dist/` with relative asset paths (`base: './'`), ready for Vercel, Cloudflare Pages, or GitHub Pages.
