# Referral Ledger

A private list of people who could refer you, every ask and every thank you. Free, private and offline.

**Use it:** https://thomascherickal.github.io/referral-ledger/

![Referral Ledger on a desktop screen](./docs/screenshots/desktop.webp)

## What it is

Referral Ledger is a private list of the people who could refer you, with every conversation, ask and thank you. It is a companion to Chapter 7 and Chapter 10 of [RECRUITED](https://thomascherickal.com/recruited): send a few warm messages a week, list twenty people who know your work, and ask two of them a week for one specific thing. It never sends a message for you.

## Features

- People with warmth, how you know each other, and what you last talked about.
- Dated warm messages, asks, replies and thanks.
- A seven-day guard against asking the same person twice in a week.
- Follow-ups on days 3, 7 and 14, then it stops.
- A This Week screen with thanks owed and up to three people to write to.
- Message starters with visible brackets for what you still need to fill in.
- Calendar (.ics) reminders and a CSV export that can leave your notes out.

## How to use it

Add the people who know your work. Each week, send a warm message or two and make at most two asks, then log what happens. Add reminders to your calendar, because the app cannot alert you while it is closed.

## Privacy and offline

Everything stays in your browser (IndexedDB). No sign-in, analytics or cookies. Export and import your data as JSON. After the first visit it works offline.

## Themes and sample data

Six themes: Dark, Light, Playful, Professional (the default), Artistic and Techno. The Sample Data tab lists example people and conversations, and adds or removes them.

## Optional AI assistant

It works only with your own OpenRouter API key, never a subscription. Once used, it talks only to openrouter.ai. The key stays in this browser and is never exported.

## Install

- Chrome or Edge: Install app.
- Android: browser menu, Install app.
- iPhone or iPad: Share, then Add to Home Screen.

## Tech stack

Plain JavaScript modules with no build step, IndexedDB storage and a service worker. Tests use Vitest and Playwright.

## Run and test

```bash
npm start
npm install
npm test
```

`npm test` checks file length, runs unit tests with coverage, then browser tests. `npm run mutate` plants faults in the rules and checks a test fails for each.

## Licence

MIT, copyright Thomas Cherickal.

The heading fonts in `styles/fonts/` are bundled with the app and keep their own open licences, listed in `styles/fonts/OFL.txt`.
