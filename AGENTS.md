# AGENTS.md

OpenCode Quest is a static React 19 + Vite + TypeScript SPA teaching OpenCode V2. No backend; progress lives in `localStorage`. Content is data-driven in `src/data/lessons/*.ts`.

## Commands

- `npm run dev`, `npm run typecheck`, `npm test`, `npm run build`
- `npm run build` already runs `tsc --noEmit`; `npm test` runs Vitest (progress logic + curriculum integrity tests).
- Verify with `npm run typecheck && npm test && npm run build` before finishing.

## Repo-specific constraints

- **Content accuracy:** Lesson text/code must match current official OpenCode V2 docs (`https://opencode.ai/docs/`), not V1. Keep each lesson's `sources` links. Do not guess command IDs, config fields, or defaults; fetch docs if unsure.
- **Routing/hosting:** `App.tsx` uses a hand-rolled hash router (`#/`, `#/lesson/:id`, `#/achievements`). `vite.config.ts` sets `base: './'` for GitHub Pages. Do not switch to browser-history routing or absolute base paths without updating the deploy setup (`.github/workflows/deploy.yml`).
- **Progress IDs:** `lesson.id`, terminal/builder `block.id` are persistence keys in `localStorage`. Renaming them loses saved user progress. `src/lib/progress.ts` owns XP/level/streak math; keep changes covered by `progress.test.ts`.
- **Content integrity:** When adding/editing lessons or labs, run `npm test`; `src/data/curriculum.test.ts` checks unique IDs, continuous lesson order, quiz validity, lab IDs, and terminal matcher regexes/sample commands. Update the sample command map there if adding a terminal lab.
- **UI conventions:** Dark gamified theme in `src/styles.css` with CSS variables; components in `src/components`. Keep progress local-only unless requirements change.
- **`cli.json` vs `opencode.json`:** In lesson content, terminal preferences (theme, keybinds, notifications) belong in global `cli.json`; server/project config belongs in `opencode.json(c)`.
