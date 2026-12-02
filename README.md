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

## Demo accounts

Authentication is a prototype stored in `localStorage`; it is **not** a production login system. Use any of these accounts with password `Demo2026!`:

| Role | Email | Name |
| --- | --- | --- |
| President | `president@mcc-nusc.edu` | Nour Ahmed |
| Vice President | `vp@mcc-nusc.edu` | Youssef Adel |
| Department Head | `head@mcc-nusc.edu` | Omar Hassan |
| Co-Head | `cohead@mcc-nusc.edu` | Hana Khaled |
| Member | `member@mcc-nusc.edu` | Mariam Hassan |
| Technical Administrator | `techadmin@mcc-nusc.edu` | Ahmed Fathy |

The login page also has role-preview buttons. Dashboard menus and data change with the selected role.

## Structure

```
public/            Static files served as-is: images/, assets/, brand/, favicon.png
src/app/           App shell and routes
src/layouts/       SiteLayout (public) and DashboardLayout (members)
src/pages/         Public pages; pages/dashboard/ holds the member dashboard
src/components/    Shared UI
src/data/          Seed and static content (site.ts, workspace.ts)
src/lib/           store.tsx (data layer), access.ts (role rules), theme, motion, utils
```

## Backend handoff (Supabase)

All data goes through `src/lib/store.tsx` (`useClub()`), which currently keeps everything in `localStorage` with seed data from `src/data/`. Replace its actions with Supabase queries and Auth; the pages only talk to `useClub()`. Role and scope rules in `src/lib/access.ts` are interface-only and must be enforced with Row Level Security.

## Notes

- Dark/light theme is persisted locally and follows the system preference on first visit.
- The binary background is global; the compact footer appears only on the home page.
- Images are WebP in `public/`; reference them with `asset("images/...")`.
- Page title, description and social tags come from `.figma/make/site.json`.
