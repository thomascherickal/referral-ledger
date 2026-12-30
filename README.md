# Referral Ledger

A private list of people who could refer you, every ask and every thank you. Free, private and offline.

**Use it:** https://thomascherickal.github.io/referral-ledger/

![Referral Ledger on a desktop screen](./docs/screenshots/desktop.webp)

## What it does

Keeps your contacts and conversations, guards against asking the same person twice in a week, schedules follow-ups and reminds you to say thank you. It never sends a message for you.

## Run it

```bash
npm start
```

## Test it

```bash
npm install
```

```bash
npm test
```

`npm test` checks file length, runs unit and integration tests with 100% coverage, then browser tests on desktop, phone and tablet sizes. `npm run mutate` plants faults in the rules and checks a test fails for each.

## Privacy

Everything stays in your browser. No accounts, analytics, cookies or AI, and no network requests except for the app's own files.

## Licence

MIT, copyright Thomas Cherickal.

The heading fonts in `styles/fonts/` are bundled with the app and keep their own open licences, listed in `styles/fonts/OFL.txt`.
