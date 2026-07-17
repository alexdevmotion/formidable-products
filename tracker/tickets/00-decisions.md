---
type: wayfinder:grilling
status: closed
---

## Question

Which infra, scope, access model, and repo/tracker should Formidable Products v1 use?

## Resolution (2026-07-17, with the user)

- **Infra**: ChatGPT Sites with native "Sign in with ChatGPT" auth and D1 database. Clerk was requested initially but is impossible on Sites because third-party auth is unavailable. Testing Sites infrastructure was an explicit user goal.
- **Scope**: a lean board with auth and profiles, project listings (progress %, stack, missing roles, compensation), search and filters, and an "I'm interested" contact flow. Messaging and reputation come later.
- **Access**: gated. Anyone can sign in, but only admin-approved members can see or post content. upb.alexander@gmail.com is the seeded admin.
- **Repo/tracker**: local git, wayfinder map as markdown in `tracker/`.
- Standing directive: **prioritize simplicity** in everything.
