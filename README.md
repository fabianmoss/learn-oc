# OpenCode Quest

A gamified, interactive learning site covering the capabilities of **OpenCode V2**. It is a static React + Vite + TypeScript single-page app with no backend.

## What is inside

- **23 lessons across 5 tracks**: First Boot, Daily Driver, Make It Yours, Operate & Scale, and Build on OpenCode.
- **Interactive labs**: simulated terminal exercises and live config builders for `opencode.json`, permissions, MCP servers, agents, and commands.
- **Checkpoint quizzes** with explanations; pass with 70%+ to complete a lesson and earn XP.
- **Gamification**: XP, levels, ranks, daily streaks, confetti, toasts, and 7 achievements.
- **Local-only progress**: stored in `localStorage` under `opencode-quest.progress.v1`. Reset from the Achievements page.
- **Offline-ready assets**: bundled fonts and content; only external actions (source links) leave the site.

Lesson content is based on the official OpenCode V2 documentation at <https://opencode.ai/docs/> as reviewed in December 2026. Every lesson links its sources.

## Development

Requires Node 22+.

```bash
npm install
npm run dev        # local dev server
npm run typecheck  # tsc --noEmit
npm test           # Vitest unit + curriculum integrity tests
npm run build      # typecheck + production build into dist/
npm run preview    # serve the production build
```

## Project layout

```text
src/
├── data/
│   ├── lessons/            # one file per track; lessons are data-driven
│   ├── tracks.ts           # track metadata and order
│   ├── achievements.ts     # badge definitions
│   └── index.ts            # assembled LESSONS, track mappings, totals
├── lib/
│   ├── progress.ts         # XP/levels/streaks, localStorage parsing, stats
│   └── progress.test.ts
├── components/             # Sidebar, Quiz, TerminalLab, Builders, CodeBlock, Inline
├── pages/                  # HomePage, LessonPage, AchievementsPage
├── App.tsx                 # hash router, progress state, toasts, confetti
└── styles.css              # theme and responsive layout
```

Routing uses `#/` hashes so the site works on GitHub Pages without server rewrites. `vite.config.ts` uses `base: './'` so assets resolve from any repository subpath.

## Adding or editing content

- Edit lessons in `src/data/lessons/*.ts`. Keep `order` values continuous and unique; `src/data/curriculum.test.ts` verifies IDs, quiz shapes, source URLs, and terminal matcher regexes.
- Use only fields, command IDs, and defaults verified against current official V2 docs. Prefer linking an official source per lesson.
- Labs and builders are keyed by `id` in progress, so never reuse or rename an existing `id` without accepting that saved progress for it will be orphaned.
- Terminal lab `matchers` are evaluated in order as stages; inputs are trimmed and matched case-insensitively by default.

## Deployment

`.github/workflows/deploy.yml` builds and deploys `dist/` to GitHub Pages on pushes to `main`. The workflow runs `actions/configure-pages` with `enablement: true` so it can enable Pages automatically. If organization policy blocks that API call, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions** manually and re-run the workflow.

> On GitHub Free, Pages for a private repository is not available — the repository must be public (or the account needs a plan that supports private Pages). The site is published at <https://fabianmoss.github.io/learn-oc/>.
