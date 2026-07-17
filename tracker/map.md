---
label: wayfinder:map
title: Formidable Products — way to launch
---

## Destination

Formidable Products — a lean project board for the Formidable Founders group — live on ChatGPT Sites, gated to approved members, where members post 80–95%-done projects and find partners to finish and launch them.

## Notes

- **Simplicity overrides everything**: architecture, deployment, maintenance. Server-rendered Hono + raw SQL, no SPA, no ORM.
- Current stack: **Vercel + Neon + Clerk** (see [Vercel migration](tickets/02-vercel-migration.md) for ids and deploy gotchas). Live: https://formidable-products-teamstockestates-projects.vercel.app
- Codex CLI (0.144.4) available locally with full subscription — use for anything needing GPT.
- Full product vision: `/Users/alex.constantin/Downloads/Finish_Together_Product_Vision.md` (this map covers only the lean v1).
- Skills to consult: frontend-design (UI), agent-browser (verification).

## Decisions so far

- [Infra: ChatGPT Sites, native auth](tickets/00-decisions.md) — Sites with Sign in with ChatGPT + D1; Clerk dropped (incompatible with Sites; user also wanted to test Sites infra).
- [Scope: lean board](tickets/00-decisions.md) — profiles, listings, filters, "I'm interested" flow; nothing more in v1.
- [Access: gated](tickets/00-decisions.md) — open sign-in, content only for approved members; admin approval; Sites sharing "people you invite".
- [Repo: local git + markdown tracker](tickets/00-decisions.md) — no GitHub yet.
- [Sites compatibility & deploy](tickets/01-sites-compatibility-deploy.md) — deployed to ChatGPT Sites, then superseded same day: user judged Sites not suitable.
- [Vercel + Neon + Clerk migration](tickets/02-vercel-migration.md) — live at https://formidable-products-teamstockestates-projects.vercel.app; D1→Neon, ChatGPT headers→Clerk hosted portal; esbuild pre-bundle to `api/index.js` (Vercel doesn't transpile .tsx), `@hono/node-server@1` vercel adapter, SSO deployment protection disabled.

## Not yet specified

- Member onboarding polish — what info to ask at access-request time, whether to notify the admin (email? none in v1?).
- Notifications/digest — do project owners learn about new interest other than by checking the site?
- Rollout to the group — admin signs in once (links seeded row), shares the URL, approves members at `/admin`; verify full flow with a second real account.
- Clerk production instance — currently a dev instance (`together-baboon-57.accounts.dev` portal); going custom-domain/production is `clerk deploy` plus `CLERK_SIGN_IN_URL` env.
- Nicer domain — vercel.app subdomain is clunky; custom domain or shorter project name when it matters.
- Schema changes — applied via Neon MCP today; future changes need an idempotent-migration convention.

## Out of scope

- Messaging, reputation/reviews, legal templates, AI matching, escrow, teams — full-vision features deferred beyond this map's destination.
- ChatGPT Sites hosting — tried, deployed, then ruled out by the user (invite-wall friction; every member needs a ChatGPT account).
- Public/open sign-up — access decision made it gated.
