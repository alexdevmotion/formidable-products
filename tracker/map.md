---
label: wayfinder:map
title: Formidable Products — way to launch
---

## Destination

Formidable Products — a lean project board for the Formidable Founders group — live on ChatGPT Sites, gated to approved members, where members post 80–95%-done projects and find partners to finish and launch them.

## Notes

- **Simplicity overrides everything**: architecture, deployment, maintenance. Server-rendered Hono + raw SQL on D1, no SPA, no ORM, no auth SDK.
- ChatGPT Sites facts (researched 2026-07-17): deploy via Codex ("confirm compatible artifacts" → "Deploy this project with Sites"); D1/R2 bound in `.openai/hosting.json`; auth via `/signin-with-chatgpt` links + `oai-authenticated-user-email` / `oai-authenticated-user-full-name` request headers; authorization must be server-side; sharing levels: invited / workspace / anyone-with-link. Docs: https://learn.chatgpt.com/docs/sites
- Codex CLI (0.144.4) available locally with full subscription — use it for compatibility checks and deploys.
- Full product vision: `/Users/alex.constantin/Downloads/Finish_Together_Product_Vision.md` (this map covers only the lean v1).
- Skills to consult: frontend-design (UI), agent-browser (verification).

## Decisions so far

- [Infra: ChatGPT Sites, native auth](tickets/00-decisions.md) — Sites with Sign in with ChatGPT + D1; Clerk dropped (incompatible with Sites; user also wanted to test Sites infra).
- [Scope: lean board](tickets/00-decisions.md) — profiles, listings, filters, "I'm interested" flow; nothing more in v1.
- [Access: gated](tickets/00-decisions.md) — open sign-in, content only for approved members; admin approval; Sites sharing "people you invite".
- [Repo: local git + markdown tracker](tickets/00-decisions.md) — no GitHub yet.
- [Sites compatibility & deploy](tickets/01-sites-compatibility-deploy.md) — live at https://formidable-products.upb-alexander.chatgpt.site (owner-only); Sites runs `npm run build` and deploys `dist/index.js` + `public/`; deploy via `codex exec --sandbox danger-full-access`.

## Not yet specified

- Member onboarding polish — what info to ask at access-request time, whether to notify the admin (email? none in v1?).
- Notifications/digest — do project owners learn about new interest other than by checking the site?
- Rollout to the group — when/how to invite members (Sites UI sharing, owner action), verify the real `oai-authenticated-user-*` headers and D1 writes with a second real account, then approve members at `/admin`.
- D1 production data care — Sites deploys don't run migrations; schema is self-bootstrapping today, but future schema changes need an idempotent-migration convention.

## Out of scope

- Messaging, reputation/reviews, legal templates, AI matching, escrow, teams — full-vision features deferred beyond this map's destination.
- Clerk auth and Vercel hosting — ruled out with the infra decision.
- Public/open sign-up — access decision made it gated.
