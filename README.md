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

## Notes

- Dark/light theme is persisted locally and follows the system preference on first visit.
- The binary background is global; the compact footer appears only on the home page.
- Static files in `dist/` require a proper Vite deployment because the build uses injected defines.
