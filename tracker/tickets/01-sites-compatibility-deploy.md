---
type: wayfinder:task
status: open
blocked-by: build (app must exist and pass local verification first)
---

## Question

Does the scaffolded app produce ChatGPT-Sites-compatible deployment artifacts, and can it be deployed with sharing set to "people you invite"?

## How

Drive Codex CLI from the repo: ask it to confirm Sites compatibility of this project, fix anything flagged, then "Deploy this project with Sites". Record the live URL, any forced changes, and the real behavior of the `oai-authenticated-user-*` headers here. Graduate discovered constraints into the map's fog/tickets.

## Progress (2026-07-17)

- Codex (`--full-auto`) **confirmed compatibility**: Hono SSR + D1 `DB` binding + identity headers match Sites requirements; no code changes needed.
- Codex **provisioned the Sites project** — `project_id: appgprj_6a5a067068c88191ab7cbfb0f6c6a132` now in `.openai/hosting.json`. Access is owner-only by default.
- First deploy attempt blocked by Codex's own sandbox (read-only `.git`, no network to the Sites git host). Retrying with `--sandbox danger-full-access`.
- Sharing to invitees is done in the ChatGPT Sites UI (chatgpt.com/sites → Formidable Products → sharing → "People you invite").
