# Phase 1: data spike results

Snapshot `data/snapshots/2026-12-19T11-27-19-883Z` (29 requests, about 35 s, no errors, no blocks).
Full output: `docs/reports/phase-1-spike-report.txt`.

## Decision: NO-GO for furniture

| Criterion | Need | Found |
|---|---|---|
| Open furniture lots | >= 10 | **5 by classifier, 3 genuine** |
| Furniture deals | >= 30 | 217 in last 24 months (undercounted, see bug below), median 3 participants |

The 5 classifier hits include 2 false positives: a medical positioning cushion
("кресло-ёстиғи") and dismantling a battery rack ("AKBni stellaji ... demontaj").

The tender list is complete (838/838, unaffected by the bug below), so the open-lot
shortfall is real for today. Furniture deal history is fine. The problem is open supply.

## Counts and null rates

**Open tenders (TradeList):** 838 open; type 1 (competitive selection) 784, type 2 (tender) 54.
Currency: UZS 804, USD 30, EUR 3, CNY 1.
Null rates are 0% for id, title, buyer, TIN, cost, currency and dates.
`region_name` is null on **30.5%** (256). In every one of those, `district_name` is set and is a Tashkent-city district
(Chilonzor, Olmazor, Yunusobod...), which confirms the brief's trap. `category_name` is always null.

**Deals (DealsList):** 166,703 on the site. Unfiltered baseline (398 most recent) has 0% nulls except
`provider_inn` at 2.0%. Currency: Сум 395, Доллар 3. `participants_count` is always present (mode 2, then 3).
Deals have no region field.

**Buyer concentration** is feasible: the `CustomerTin` filter is exact (0 mismatches), and all 5 open
furniture lots' buyers have >= 5 deals in 12 months (20–199).

## What the open lots actually are

Word stems across all 838 open titles are dominated by services: surveys/geology, valuation ("baholash"),
design documentation ("loyiha"), repair/construction ("ta'mir", "qurilish"). Goods categories are thin.
Hypothesis, not verified: goods such as furniture mostly go through the exchange's e-shop/auction channels.

| Candidate (crude dictionary) | Open lots | Share of recent deals | Median participants |
|---|---|---|---|
| Repair & construction works | 106 | 23% (93/398) | 3 |
| Design docs & surveys | 83 | 8% | 3 |
| Valuation services | 43 | 6% | 4 |
| Medical goods/services | 25 | 2.5% | 3 |
| IT equipment | 11 | 1.8% | 4 |
| Furniture | 5 (3 genuine) | 1.3% | 3 |

## Bug found and fixed

`DealsList` treats `To` as **exclusive** and repeats some deals as duplicate rows. Stopping on "short page"
ended every deal query after page 1 (e.g. "мебел": 199 of 1,539 fetched). Fixed in `uzex-public-api.ts`
(send `to + 1`, stop on `rn` coverage) and verified live (`From=1,To=201` -> rn 1..200). `TradeList`
is inclusive and was complete. The current snapshot's deal sets are therefore partial. Re-fetch after the
category decision.

## Classifier notes for Phase 2

- False positives seen: electrical switchgear "шкафлар" with "кВ", dental/gynaecological chairs (excluded
  already), positioning cushion "ёстиқ", battery rack "AKB ... stellaj".
- "jihozlar / жиҳозлар" ("equipment/furnishings") is left unclassified on purpose (too ambiguous).
- 716/838 open titles match none of the spike dictionaries. Expected, because only furniture got a full dictionary.
