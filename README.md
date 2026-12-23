# Wealth dashboard concept

A family office dashboard that answers one question: **what do we own, and can I trust this number?**

**Live demo: https://soupah.vercel.app**

Made by [Promise James](https://promisejames.com), with Claude Code. Every figure shows where it came from, how old it is and whether anyone disputes it.

> This is an independent, self initiated concept. It is not affiliated with or endorsed by Soupah. The Soupah name and logo belong to their owner. The Marlowe family and all figures are invented.

## Try it

1. Harbour House has two values. Open **Choose a value** and settle it.
2. Watch the net worth, the chart and the proven share change.
3. Add the sample statement. One figure is hard to read, so the app asks instead of guessing.
4. Pick the wrong amount first and see what happens.

You can restart the demo at any time from the family menu.

## What to look at

- Status on every holding: Verified, Estimated, Disputed or Out of date
- A change chart that explains each movement with the document behind it
- A review list ordered by effect on net worth
- Empty and loading states
- Desktop, tablet and phone layouts

## Built with

Next.js, TypeScript and Tailwind CSS. No backend: the sample data and all the maths run in the browser.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3200. The app always runs on port 3200.

## Tests

```bash
npm test            # the maths, every total in docs/SAMPLE_DATA.md
npm run test:e2e    # the whole story in a browser, on desktop and phone
```

The browser test needs a browser once: `npx playwright install chromium`. With Edge or Chrome already installed, `PW_CHANNEL=msedge npm run test:e2e` uses that instead.
