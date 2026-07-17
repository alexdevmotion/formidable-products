---
type: wayfinder:grilling
status: closed
---

## Question

Which infra, scope, access model, and repo/tracker should Formidable Products v1 use?

## Resolution (2026-07-17, with the user)

- **Infra**: ChatGPT Sites with native "Sign in with ChatGPT" auth and D1 database. Clerk was requested initially but is impossible on Sites (no third-party auth) — dropped. Testing Sites infra was an explicit user goal.
- **Scope**: lean board — auth+profiles, project listings (progress %, stack, missing roles, compensation), search/filters, "I'm interested" contact flow. Messaging/reputation later.
- **Access**: gated — anyone signs in, but content is visible/postable only to admin-approved members. upb.alexander@gmail.com seeded as admin.
- **Repo/tracker**: local git, wayfinder map as markdown in `tracker/`.
- Standing directive: **prioritize simplicity** in everything.
