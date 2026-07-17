# Formidable Products

Private project board for the Formidable Founders group: post projects that are 80–95% done, show which seats are still open (and what's on offer — pay, rev-share, equity), and find the people inside the group to finish and launch together.

Built for **ChatGPT Sites**: Hono + server-rendered JSX, D1 (SQLite) via the `DB` binding, auth via Sign in with ChatGPT. No SPA, no ORM, no auth SDK — the app bootstraps its own schema on first request, so deployment has zero extra steps.

## Local development

```sh
npm install
npm run dev        # wrangler dev with a local D1 at http://localhost:8787
```

Locally there is no ChatGPT sign-in, so `wrangler.jsonc` sets `DEV_USER` (email|name), which the app honors **only on localhost**. Change it to test other roles (e.g. an unapproved member).

## Deployment (ChatGPT Sites)

Bindings are declared in `.openai/hosting.json` (`d1: "DB"`). Deploy via Codex: ask it to confirm the project produces Sites-compatible artifacts, then "Deploy this project with Sites". Set sharing to **people you invite**.

Auth in production: Sites forwards `oai-authenticated-user-email` / `oai-authenticated-user-full-name` headers after `/signin-with-chatgpt`; all authorization is server-side (`src/auth.ts`). New sign-ins land in a pending state until approved at `/admin` (seed admin: upb.alexander@gmail.com).

## Project tracker

Planning lives in `tracker/map.md` (wayfinder map) with tickets in `tracker/tickets/`.
