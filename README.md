# Formidable Products

Private project board for the Formidable Founders group: post projects that are 80–95% done, show which seats are still open (and what's on offer — pay, rev-share, equity), and find the people inside the group to finish and launch together.

**Live:** https://formidable-products-teamstockestates-projects.vercel.app

## Stack (deliberately lean)

- **Hono** with server-rendered JSX — no SPA, no React, no ORM
- **Vercel** — one bundled function (`api/index.js`, built by esbuild from `src/server.tsx`) + static `public/`
- **Neon Postgres** — project `sparkling-recipe-46789545`, raw SQL via `@neondatabase/serverless` (schema in `schema.sql`)
- **Clerk** — app `Formidable Products` (`app_3Gd2ZzIRJH2sJMNzmF01r4DzRtL`), hosted sign-in portal + `@hono/clerk-auth`; sessions verified server-side

Access is gated: anyone can sign in via Clerk, but content is only visible after an admin approves them at `/admin` (seed admin: upb.alexander@gmail.com).

## Local development

```sh
npm install
npm run dev        # vercel dev; env comes from .env.local (Clerk keys, DATABASE_URL)
```

`clerk env pull` refreshes Clerk keys. Without Clerk keys set, the app falls back to `DEV_USER` (email|name) — honored only on localhost.

## Deploy

```sh
npm run check && npm run build
npx vercel@latest deploy --prod --yes
```

Vercel runs `npm run build` itself on deploy; the build must produce `api/index.js` (gitignored). Production env vars (`DATABASE_URL`, `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`) are already set on the Vercel project (`vercel env ls production`).

Gotchas learned the hard way (don't regress these):
- Vercel's builders don't transpile `.tsx` — that's why esbuild pre-bundles everything into `api/index.js`.
- The bundle must be **ESM** (repo has `"type": "module"`) with a `createRequire` banner.
- The Vercel **Node** runtime needs `handle` from `@hono/node-server/vercel` (**v1** — v2 dropped that export), not `hono/vercel`.

## Project tracker

Planning lives in `tracker/map.md` (wayfinder map) with tickets in `tracker/tickets/`.
