# Contributing

Thanks for helping. Small, focused pull requests are easiest to review.

## Pick an issue

- Start with an issue labelled [good first issue](https://github.com/JayRichh/poe2/labels/good%20first%20issue). [help wanted](https://github.com/JayRichh/poe2/labels/help%20wanted) issues are a step up.
- Comment on the issue to say you are taking it, so two people do not do the same work.
- Each issue names the files, a "Check:" line that tells you when it is done, and a hint.
- Stuck, or not sure which issue fits? Ask in [Discussions](https://github.com/JayRichh/poe2/discussions/categories/q-a).

## Run it locally

You need Node 22 (CI uses 22) and npm.

```bash
git clone https://github.com/<you>/poe2.git
cd poe2
npm ci
npm run dev        # http://localhost:3000
```

The pages, build and tests run without environment variables. `NEXT_PUBLIC_POE_CLIENT_ID` (`src/config/env.ts`) is only for sign-in, which is switched off (issue #1).

## Before you open a pull request

Run the same four checks CI runs:

```bash
npx tsc --noEmit
npm run lint
npm run build
npm test
```

If you change a page's content, bump its date in `src/config/content-dates.ts` so the sitemap's `lastmod` stays accurate.

## Open the pull request

1. Fork the repo and create a branch from `main`, for example `fix/time-ago-plural`.
2. Commit with a short message that says what changed.
3. Push and open a pull request against `main`. Write `Closes #<issue number>` in the description.
4. Say how you checked it (the issue's "Check:" line), and add a before/after screenshot for anything visible.
