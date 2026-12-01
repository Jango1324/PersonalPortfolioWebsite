# Old Laptop — Zhangir Meirbek's Portfolio

An interactive, 3D "old laptop on a workbench" portfolio. See `CLAUDE.md` for the full concept,
design system, and content spec, and `PROMPTS.md` for the phased build plan.

## Stack

Vite + React + TypeScript, `three` / `@react-three/fiber` / `@react-three/drei` for the 3D scene,
GSAP for sequenced animations, zustand for app state, react-router for `/` and `/resume`.

## Getting started

```sh
npm install
npm run dev
```

Opens the dev server (default `http://localhost:5173`).

## Scripts

| Script                 | Does                                           |
| ---------------------- | ---------------------------------------------- |
| `npm run dev`          | Start the Vite dev server                      |
| `npm run build`        | Type-check (`tsc -b`) and build for production |
| `npm run preview`      | Preview the production build locally           |
| `npm run lint`         | Lint with ESLint                               |
| `npm run lint:fix`     | Lint and auto-fix                              |
| `npm run format`       | Format the repo with Prettier                  |
| `npm run format:check` | Check formatting without writing               |
| `npm run typecheck`    | Type-check only, no build output               |

All scripts are plain Node/npm invocations and run the same on Windows, macOS, and Linux.

## Deploy

Deployed on [Vercel](https://vercel.com) from `Jango1324/PersonalPortfolioWebsite`. Pushing to
`main` triggers a production deploy; other branches get preview deploys. Build command
`npm run build`, output directory `dist`.
