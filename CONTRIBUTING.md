# Contributing to Formidable Products

Thanks for helping improve the board for Formidable founders.

## Before you start

1. Check [the project tracker](tracker/map.md) and existing pull requests to avoid duplicate work.
2. Open an issue or start a discussion for a substantial change before building it.
3. Never add credentials, database URLs, Clerk keys, or `.env` files to Git.

## Pull-request workflow

1. Fork the repository and create a focused branch.
2. Make the smallest change that solves the problem.
3. Run `npm run check`, `npm test`, and `npm run build`.
4. Open a pull request against `main` that explains the user-visible change and how you tested it.

`main` is protected. Contributors cannot push directly to it or merge their own pull requests. The repository owner must review and approve every pull request before it can merge.

## Keep changes easy to review

- Keep each pull request focused on one outcome.
- Update documentation when behavior or setup changes.
- Preserve the server-rendered Hono approach; do not introduce an SPA or ORM without prior discussion.
- Be respectful and constructive in issues and reviews.
