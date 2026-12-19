# CLAUDE.md

Guidance for Claude Code (and humans) working in this repository.

## What this repo is

The **frontend** of TenderFit: a Next.js + MUI web app that answers
**"Bu tenderga kirsam arziydimi?"** for a first-time supplier in Uzbekistan. Each
public tender lot gets **KIR / EHTIYOT BO'L / KIRMA**, with reasons backed by data.

The **backend is a separate project**, built from the backend TZ (NestJS + Prisma +
PostgreSQL). This app computes nothing about verdicts, statistics or
classification: **every number, verdict, reason, sample size and source link
comes from the backend API** and is rendered as received.

Out of scope: login, search beyond the simple filters, alerts, payments, bid submission.

## Commands

```bash
npm run dev         # http://localhost:3000 (needs the backend at NEXT_PUBLIC_API_BASE_URL)
npm run build       # production build
npm run typecheck   # next typegen + tsc
npm run lint        # eslint
npm test            # vitest (unit + screen tests)
```

Config: copy `.env.example` to `.env.local`. `NEXT_PUBLIC_API_BASE_URL` defaults to `http://localhost:4000/api`.
No Docker.

## Structure

```
src/
  app/                 routes only (thin): /lots, /lots/[ref], /profile, error, not-found
  features/            one folder per screen; features never import each other
    profile/           ProfileScreen, ProfileForm
    lots/              LotsScreen, LotCard, LotFilters, LotReferenceInput, useLots
    verdict/           VerdictScreen, VerdictHero, SignalList, SimilarDeals, Checklist, useVerdict
  shared/
    api/               contracts.ts (zod schemas = API contract), http-client, endpoints, query keys, ApiError
    profile/           localStorage profile store (versioned) + useProfile
    lib/               pure helpers: lot-reference parser, formatting (Asia/Tashkent)
    ui/                VerdictBadge, SignalStatusChip, SourceLinks, state views, BrowserOnly, AppShell
    providers/         MUI theme + TanStack Query client
  i18n/uz.ts           ALL Uzbek UI text (no string literals in components)
  theme/               MUI theme, verdict colours
  test/                setup, render helpers, SYNTHETIC fixtures
tools/snapshot/, data/, docs/   Phase 1 data spike (source research for the backend team)
```

## API contract

`src/shared/api/contracts.ts` mirrors the backend TZ §8: `GET /reference`, `GET /lots`,
`GET /lots/:ref`, `POST /lots/:ref/verdict`, error envelope `{ error: { code, message } }`.
Every response is parsed with these schemas; a mismatch becomes `CONTRACT_MISMATCH`.
If the backend changes the contract, update `contracts.ts` first, then the UI.

## Rules

- **Honesty:** never show a win probability or percentage chance. Competition is shown only as
  `past / o'rta / yuqori`. Show sample size and source links beside every data claim. Render buyer
  concentration text as received (neutral). Footer on every screen: "Bu tavsiya. Yakuniy qaror sizniki."
- **Deposit:** the amount is never available. Always show "Lot sahifasida tekshiring" with a link to the lot page.
- The checklist is labelled as general, not lot-specific.
- Every screen works at **380 px** and has loading, empty and error states.
- Profile-dependent UI renders browser-only (`BrowserOnly`, which uses `use(browser())`) to avoid hydration mismatch.
- Colour never carries meaning alone: verdicts and statuses always have a text label.
- Test fixtures are labelled `SYNTHETIC`; never put real-looking invented records in the app.
- TypeScript strict, no `any`. Code and comments in English; UI text in Uzbek (Latin) via `uz.ts`.

## Next.js

This project uses Next.js 16 with `cacheComponents` and `partialPrefetching`. APIs differ from
older versions (e.g. `params` is a Promise, error boundaries get `retry`). Read the guide in
`node_modules/next/dist/docs/` before writing Next.js code. @AGENTS.md
