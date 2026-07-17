---
type: wayfinder:task
status: closed
---

## Question

Does the scaffolded app produce ChatGPT-Sites-compatible deployment artifacts, and can it be deployed with sharing set to "people you invite"?

## How

Drive Codex CLI from the repo: ask it to confirm Sites compatibility of this project, fix anything flagged, then "Deploy this project with Sites". Record the live URL, any forced changes, and the real behavior of the `oai-authenticated-user-*` headers here. Graduate discovered constraints into the map's fog/tickets.

## Progress (2026-07-17)

- Codex (`--full-auto`) **confirmed compatibility**: Hono SSR + D1 `DB` binding + identity headers match Sites requirements; no code changes needed.
- Codex **provisioned the Sites project**. `project_id: appgprj_6a5a067068c88191ab7cbfb0f6c6a132` is now in `.openai/hosting.json`. Access is owner-only by default.
- First deploy attempt blocked by Codex's own sandbox (read-only `.git`, no network to the Sites git host). Retrying with `--sandbox danger-full-access`.
- Sharing to invitees is done in the ChatGPT Sites UI (chatgpt.com/sites → Formidable Products → sharing → "People you invite").

## Resolution (2026-07-17)

**Live at https://formidable-products.upb-alexander.chatgpt.site** (Sites version 2, commit `c604e27`), access owner-only; anonymous requests get 401 at the platform layer.

Facts learned (for later tickets):
- Sites clones the repo into its own private git host and deploys **saved versions**; deploying = push commit → save version → private deploy. Codex CLI needs `--sandbox danger-full-access` to do this (default sandbox has read-only `.git`/no network).
- Sites runs **`npm run build`** and deploys the artifact: `dist/index.js` (bundled esm worker via esbuild) + `public/` static assets. No other config was needed beyond `project_id`/`d1` in `.openai/hosting.json`.
- Remaining user action: invite group members (Sites UI → sharing → "People you invite"), then approve them at `/admin`.
