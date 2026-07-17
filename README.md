# Formidable Products

A project board for the Formidable Founders group. Share products that are close to launch, the collaborators still needed, and what is on offer (pay, revenue share, or equity).

**Live app:** [formidableproducts.vercel.app](https://formidableproducts.vercel.app)

## Contributing

Builders are welcome to contribute. Please read [CONTRIBUTING.md](CONTRIBUTING.md), then fork the repository and open a pull request. Direct pushes and merges to `main` are protected: every change needs a review and approval from the repository owner.

## Local development

```sh
npm install
npm run dev
```

The app uses Vercel, Clerk, and Neon Postgres. Create `.env.local` with the required Clerk and database values; do not commit it. Without Clerk keys, `DEV_USER` (`email|name`) works only on localhost.

## Checks and deployment

```sh
npm run check
npm test
npm run build
```

Vercel deploys the production app. The build bundles `src/server.tsx` into the ignored `api/index.js` artifact.

## Project tracker

Planning lives in [tracker/map.md](tracker/map.md), with individual tickets under `tracker/tickets/`.
