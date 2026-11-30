# Certify v2 — Frontend

Certificate and badge verification for the SLIIT Mozilla Campus Club, built with **Next.js (App Router)**, React 19, TypeScript and Tailwind CSS v4.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
```

| Script          | What it does                    |
| --------------- | ------------------------------- |
| `npm run dev`   | Start the dev server            |
| `npm run build` | Production build                |
| `npm run start` | Serve the production build      |
| `npm run lint`  | ESLint (`eslint-config-next`)   |

## Environment variables

Set in `.env` (or `.env.local` to override locally):

| Variable                   | Purpose                                                    |
| -------------------------- | ---------------------------------------------------------- |
| `NEXT_PUBLIC_BACKEND_API`  | Certify backend base URL, e.g. `http://localhost:8000/api` |
| `NEXT_PUBLIC_ACCOUNTS_API` | SLIIT Mozilla accounts (SSO) API base URL                  |

`NEXT_PUBLIC_*` values are inlined at build time, so rebuild after changing them.

## Project layout

```
src/
  app/                 # Routes (App Router) — thin wrappers around views
    page.tsx                         /
    verify/                          /verify
    certificates/[id]/               /certificates/:id
    badges/verify/                   /badges/verify?id=<badgeId>
    admin/layout.tsx                 auth gate for every /admin/* route
    admin/certificates/new/          /admin/certificates/new
    admin/templates/new/             /admin/templates/new
    admin/badges/new/                /admin/badges/new
    admin/badges/templates/new/      /admin/badges/templates/new
  views/               # Page components (client components)
  components/          # Shared UI (header, footer, auth provider, PDF viewer…)
  lib/                 # Auth helpers and authFetch
```

Auth is client-side: the JWT from the accounts API is kept in `localStorage` (`certify_token`) and checked against `/users/me`. The backend still enforces the `certify-admin` role on every admin call.
