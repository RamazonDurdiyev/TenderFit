# TenderFit (web)

**"Bu tenderga kirsam arziydimi?"** TenderFit tells a first-time supplier in
Uzbekistan whether a public tender lot is worth bidding on. Each lot gets a verdict:
**KIR / EHTIYOT BO'L / KIRMA**, with reasons backed by public data, the sample size
and a source link.

> Bu tavsiya. Yakuniy qaror sizniki.

This repository is the **frontend** (Next.js 16 + MUI, Uzbek UI). All data comes from
the TenderFit backend API, which is a separate project.

## Screens

| Route | Screen | API |
|---|---|---|
| `/profile` | Category, regions, max contract value (saved in the browser) | `GET /reference` |
| `/lots` | Open lots with verdict badges, filters, "paste lot URL or number" | `GET /lots` |
| `/lots/[ref]` | Large verdict, reasons with evidence, similar past deals, general checklist | `POST /lots/:ref/verdict` (or `GET /lots/:ref` without a profile) |

All screens work at 380 px wide and have loading, empty and error states.

## Getting started

Requirements: Node >= 24, a running TenderFit backend.

```bash
npm install
cp .env.example .env.local      # set NEXT_PUBLIC_API_BASE_URL (default http://localhost:4000/api)
npm run dev                     # http://localhost:3000
```

Without the backend the app still loads, but it shows "Server bilan aloqa yo'q" with a retry button.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run typecheck` | Generate route types, then `tsc` |
| `npm run lint` | ESLint |
| `npm test` | Vitest: unit tests and screen tests against a mocked API (SYNTHETIC fixtures) |

## Architecture

```
src/app        thin routes
src/features   one folder per screen (profile, lots, verdict)
src/shared     API contract + client, profile store, formatting, UI building blocks
src/i18n/uz.ts all Uzbek UI text
```

The API contract lives in `src/shared/api/contracts.ts` as zod schemas. Every response is
validated before it is rendered. The app never computes verdicts or statistics itself.

## Data and honesty

- Data: public, login-free lists from [etender.uzex.uz](https://etender.uzex.uz), collected and
  processed by the backend. Phase 1 data research is in `docs/` and `tools/snapshot/`.
- No win probability is ever shown. Competition is `past / o'rta / yuqori`.
- Every data claim shows its sample size and source links.
- Deposit amounts are not in the public data, so the app shows "Lot sahifasida tekshiring".
