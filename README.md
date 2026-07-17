# Formidable Products

Private project board for the Formidable Founders group. Post projects that are 80–95% done, show which roles are still open and what is on offer (pay, revenue share, or equity), and find people in the group who can help launch them.

**Live:** https://formidableproducts.vercel.app

## Stack (deliberately lean)

- **Hono** with server-rendered JSX. No SPA, React, or ORM.
- **Vercel** with one bundled function (`api/index.js`, built by esbuild from `src/server.tsx`) and static `public/`.
- **Neon Postgres** project `sparkling-recipe-46789545`, with raw SQL via `@neondatabase/serverless` (schema in `schema.sql`).
- **Clerk** app `Formidable Products` (`app_3Gd2ZzIRJH2sJMNzmF01r4DzRtL`) with hosted sign-in and `@hono/clerk-auth`. Sessions are verified server-side.

Access is gated: anyone can sign in via Clerk, but content is only visible after an admin approves them at `/admin` (seed admin: upb.alexander@gmail.com).

## Local development

```sh
npm install
npm run dev        # vercel dev; env comes from .env.local (Clerk keys, DATABASE_URL)
```

`clerk env pull` refreshes Clerk keys. Without Clerk keys set, the app falls back to `DEV_USER` (email|name), which is honored only on localhost.

## Deploy

```sh
npm run check && npm run build
npx vercel@latest deploy --prod --yes
```

Vercel runs `npm run build` itself on deploy; the build must produce `api/index.js` (gitignored). Production env vars (`DATABASE_URL`, `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`) are already set on the Vercel project (`vercel env ls production`).

Gotchas learned the hard way (don't regress these):
- Vercel's builders don't transpile `.tsx`, so esbuild pre-bundles everything into `api/index.js`.
- The bundle must be **ESM** (repo has `"type": "module"`) with a `createRequire` banner.
- The Vercel **Node** runtime needs `handle` from `@hono/node-server/vercel` (**v1**; v2 dropped that export), not `hono/vercel`.

## Project tracker

Planning lives in `tracker/map.md` (wayfinder map) with tickets in `tracker/tickets/`.
