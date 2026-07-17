---
type: wayfinder:task
status: closed
---

## Question

Migrate off ChatGPT Sites (user verdict 2026-07-17: "not suitable") to the leanest Vercel-based stack and redeploy.

## Resolution (2026-07-17)

**Live at https://formidable-products-teamstockestates-projects.vercel.app** — Vercel (team `teamstockestates-projects`, project `prj_w70bGkGi1BN6y7poysMrZj5R6fBC`) + Neon Postgres (`sparkling-recipe-46789545`) + Clerk (`app_3Gd2ZzIRJH2sJMNzmF01r4DzRtL`, dev instance `together-baboon-57`).

What changed: D1 → Neon (raw SQL, `$n` placeholders, `RETURNING id`, `ON CONFLICT`); ChatGPT identity headers → Clerk (`@hono/clerk-auth`, hosted portal sign-in, members linked by `clerk_id` after first email lookup); schema applied once via Neon MCP instead of runtime bootstrap. Pages/styles untouched.

Deploy landmines (all hit, all fixed — see README "Gotchas"): Vercel builders don't transpile `.tsx` (esbuild pre-bundle required); ESM-vs-CJS bundle mismatch with `"type": "module"`; `hono/vercel` web handler hangs on the Node runtime (use `@hono/node-server@1` `/vercel` adapter); Vercel SSO deployment protection was on by default (disabled via API); force https in redirect URLs behind the proxy.

Remaining user steps: sign in once at the live URL (links your seeded admin row), then approve members at `/admin` as they join; optionally `clerk deploy` a production Clerk instance + custom domain later.
