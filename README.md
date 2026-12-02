# MCC NUSC Web

Frontend for the MCC NUSC website and member dashboard, exported from Figma Make.

## Run locally

```bash
pnpm install
pnpm dev
```

Verify the production build:

```bash
pnpm exec tsc --noEmit -p tsconfig.json && pnpm build
```

## Environment

Copy `.env.example` to `.env` and fill in the Supabase project values:

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Without them the site still runs, with empty content and forms that report the backend is not connected.

## Structure

```
public/            Static files served as-is: images/, brand/, favicon.png
src/app/           App shell and routes
src/layouts/       SiteLayout (public) and DashboardLayout (members)
src/pages/         Public pages; pages/dashboard/ holds the member dashboard
src/components/    Shared UI (ui.tsx, cards.tsx, states.tsx for loading/error screens)
src/data/          Types and the fixed team list (site.ts); dashboard types and seeds (workspace.ts)
src/lib/           content.tsx (Supabase content), submissions.ts (public forms), supabase.ts,
                   store.tsx (dashboard data), access.ts (role rules), title.ts, theme, motion, utils
supabase/          migrations/, seed.sql and a README with the table-to-page map
```

## Backend (Supabase)

Public site: `ContentProvider` (`src/lib/content.tsx`) reads the tables in `supabase/migrations/` once on load; pages show a loading screen, then content, or an error screen with a retry button. Public forms call the three RPCs in `src/lib/submissions.ts`. Setup steps and the JSON shapes are in `supabase/README.md`.

Everything is empty by default: add rows in Supabase and they show up on the site. The five teams (HR, PR, Events, Marketing, Technical) are fixed in `src/data/site.ts`; their descriptions, photos and leads come from `department_content`.

Member dashboard: a prototype that runs on `localStorage` (`src/lib/store.tsx`, `useClub()`) and is **off by default**: `/login`, `/dashboard` and every link to them are hidden unless `VITE_ENABLE_DASHBOARD=true` (see `src/lib/features.ts`). Its login and roles are interface-only; before enabling it for real, replace them with Supabase Auth and Row Level Security that mirrors `src/lib/access.ts`.

## Deploy (Vercel)

1. Import the repository; `vercel.json` sets the Vite build, output folder and the single-page-app rewrite.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under Project Settings → Environment Variables.
3. Vercel installs with `--no-frozen-lockfile`, so it resolves dependencies itself. Run `pnpm install` locally and commit `pnpm-lock.yaml` when convenient, to pin exact versions.

## Notes

- Dark/light theme is persisted locally and follows the system preference on first visit.
- The binary background is global; the compact footer appears only on the home page.
- Images are WebP in `public/`; reference them with `asset("images/...")`. Images coming from Supabase are full URLs.
- Tab titles are set per page with `usePageTitle()`; default title and social tags come from `.figma/make/site.json`.
- Fonts are bundled with `@fontsource-variable/inter`; nothing loads from external font hosts.
- The site photos are `images/hero-hackathon.webp`, `images/community.webp` and `images/learning.webp`; replace a file with the same name to change one.
