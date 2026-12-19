/**
 * Phase 1 data-quality report. Reads a snapshot from disk only (works offline).
 *
 *   node tools/snapshot/src/spike-report.ts [snapshotDir]
 *
 * Prints record counts, null rates, category matches and the GO / NO-GO
 * decision: GO if >= 10 open lots and >= 30 deals in DEMO_CATEGORY.
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { CATEGORIES } from './classification/category-dictionary.ts';
import { TitleClassifier } from './classification/title-classifier.ts';
import { DEMO_CATEGORY, WINDOWS } from './config.ts';
import { monthsBefore, parseSourceDate } from './source/source-time.ts';
import type { RawDealRow, RawTenderRow } from './source/uzex-public-api.ts';
import { SnapshotReader } from './snapshot/snapshot-store.ts';

const GO_MIN_OPEN_LOTS = 10;
const GO_MIN_DEALS = 30;
const MIN_DEALS_WITH_PARTICIPANTS = 10;
const MIN_BUYER_DEALS = 5;

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

const pct = (part: number, whole: number): string => (whole === 0 ? 'n/a' : `${((100 * part) / whole).toFixed(1)}%`);
const isBlank = (v: unknown): boolean => v === null || v === undefined || (typeof v === 'string' && v.trim() === '');

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

function nullRates<T extends object>(rows: T[], fields: Array<keyof T>): void {
  for (const field of fields) {
    const blanks = rows.filter((r) => isBlank(r[field])).length;
    console.log(`  ${String(field).padEnd(20)} ${String(blanks).padStart(6)} / ${rows.length}  ${pct(blanks, rows.length)}`);
  }
}

function countBy<T>(items: T[], key: (item: T) => string): Array<[string, number]> {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(key(item), (counts.get(key(item)) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

function sample<T>(items: T[], n: number, seed: number): T[] {
  // Small deterministic LCG so the printed sample is reproducible.
  let state = seed;
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    state = (state * 1103515245 + 12345) % 2 ** 31;
    const j = state % (i + 1);
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy.slice(0, n);
}

async function main(): Promise<void> {
  const arg = process.argv[2];
  const reader = arg ? await SnapshotReader.open(path.resolve(arg)) : await SnapshotReader.latest(path.join(REPO_ROOT, 'data', 'snapshots'));
  const { manifest } = reader;
  const now = new Date();
  const classifier = new TitleClassifier(CATEGORIES);
  const inDemo = (title: string | null): boolean => classifier.classify(title).includes(DEMO_CATEGORY);

  console.log(`# Phase 1 data spike — snapshot ${manifest.runId}`);
  console.log(`status=${manifest.status}${manifest.stopReason ? ` (${manifest.stopReason})` : ''}, requests=${manifest.entries.length}, report time=${now.toISOString()}`);

  // ---------------------------------------------------------------- tenders
  const tenderRows = (await reader.rows<RawTenderRow>('tenders')).map((r) => r.row);
  const tenders = [...new Map(tenderRows.map((t) => [t.id, t])).values()];
  const open = tenders.filter((t) => (parseSourceDate(t.end_date)?.getTime() ?? 0) > now.getTime());
  console.log(`\n## Tenders (TradeList)`);
  console.log(`rows=${tenderRows.length}, unique=${tenders.length}, reported total=${tenderRows[0]?.total_count ?? 0}, still open now=${open.length}`);
  console.log(`type_id: ${countBy(tenders, (t) => String(t.type_id)).map(([k, v]) => `${k}=${v}`).join(', ')}`);
  console.log(`currency: ${countBy(tenders, (t) => t.currency_codeabc ?? 'null').map(([k, v]) => `${k}=${v}`).join(', ')}`);
  console.log('null / blank rates:');
  nullRates(tenders, ['display_no', 'name', 'seller_name', 'seller_tin', 'cost', 'currency_codeabc', 'start_date', 'end_date', 'region_name', 'district_name', 'category_name']);
  const regionNullDistrictSet = tenders.filter((t) => isBlank(t.region_name) && !isBlank(t.district_name));
  console.log(`region null but district set: ${regionNullDistrictSet.length} (districts: ${countBy(regionNullDistrictSet, (t) => t.district_name ?? '').slice(0, 5).map(([k, v]) => `${k}=${v}`).join(', ')})`);
  console.log(`regions: ${countBy(tenders, (t) => t.region_name ?? 'null').map(([k, v]) => `${k}=${v}`).join(', ')}`);

  // ------------------------------------------------------------------ deals
  const dealEntries = [
    ...(await reader.rows<RawDealRow>('deals-recent')),
    ...(await reader.rows<RawDealRow>('deals-keyword')),
    ...(await reader.rows<RawDealRow>('deals-buyer')),
  ];
  const deals = [...new Map(dealEntries.map((e) => [e.row.deal_id, e.row])).values()];
  const recent = [...new Map((await reader.rows<RawDealRow>('deals-recent')).map((e) => [e.row.deal_id, e.row])).values()];
  console.log(`\n## Deals (DealsList)`);
  console.log(`rows fetched=${dealEntries.length}, unique deals=${deals.length}, reported total on site=${recent[0]?.total_count ?? 'n/a'}`);
  for (const ds of ['deals-recent', 'deals-keyword', 'deals-buyer'] as const) {
    const entries = manifest.entries.filter((e) => e.dataset === ds);
    console.log(`  ${ds.padEnd(14)} requests=${entries.length}, rows=${entries.reduce((s, e) => s + e.rows, 0)}`);
  }
  const recentDates = recent.map((d) => parseSourceDate(d.deal_date)).filter((d): d is Date => d !== null).sort((a, b) => a.getTime() - b.getTime());
  console.log(`baseline (unfiltered recent ${recent.length} deals) spans ${recentDates[0]?.toISOString()} .. ${recentDates.at(-1)?.toISOString()}`);
  console.log('null / blank rates on the unfiltered baseline:');
  nullRates(recent, ['display_no', 'trade_id', 'category_name', 'customer_name', 'customer_inn', 'provider_name', 'provider_inn', 'start_cost', 'deal_cost', 'currency_name', 'participants_count', 'deal_date']);
  console.log(`currency_name: ${countBy(recent, (d) => d.currency_name ?? 'null').map(([k, v]) => `${k}=${v}`).join(', ')}`);
  console.log(`participants_count distribution: ${countBy(recent, (d) => String(d.participants_count)).slice(0, 10).map(([k, v]) => `${k}:${v}`).join(', ')}`);

  // ------------------------------------------------------- classification
  console.log(`\n## Category matches (title keyword classifier)`);
  console.log('category      open lots   baseline deals (unbiased sample)');
  for (const c of CATEGORIES) {
    const lots = open.filter((t) => classifier.classify(t.name).includes(c.id)).length;
    const base = recent.filter((d) => classifier.classify(d.category_name).includes(c.id)).length;
    console.log(`  ${c.id.padEnd(12)} ${String(lots).padStart(9)}   ${String(base).padStart(6)} / ${recent.length} (${pct(base, recent.length)})`);
  }
  const unclassifiedOpen = open.filter((t) => classifier.classify(t.name).length === 0).length;
  console.log(`  unclassified open lots: ${unclassifiedOpen} / ${open.length}`);

  // ------------------------------------------------------- demo category
  const windowStart = monthsBefore(now, WINDOWS.categoryDealsMonths);
  const demoLots = open.filter((t) => inDemo(t.name));
  const demoDealsAll = deals.filter((d) => inDemo(d.category_name));
  const demoDeals = demoDealsAll.filter((d) => (parseSourceDate(d.deal_date)?.getTime() ?? 0) >= windowStart.getTime());
  const withParticipants = demoDeals.filter((d) => typeof d.participants_count === 'number');
  const keywordHits = [...new Map((await reader.rows<RawDealRow>('deals-keyword')).map((e) => [e.row.deal_id, e.row])).values()];
  const rejected = keywordHits.filter((d) => !inDemo(d.category_name));

  console.log(`\n## DEMO_CATEGORY = ${DEMO_CATEGORY}`);
  console.log(`open lots: ${demoLots.length}  (non-UZS: ${demoLots.filter((t) => t.currency_codeabc !== 'UZS').length})`);
  console.log(`deals classified ${DEMO_CATEGORY}: ${demoDealsAll.length} total, ${demoDeals.length} in last ${WINDOWS.categoryDealsMonths} months`);
  console.log(`  with participants_count: ${withParticipants.length} (engine needs >= ${MIN_DEALS_WITH_PARTICIPANTS}); median participants = ${median(withParticipants.map((d) => d.participants_count!))}`);
  console.log(`  provider_inn null: ${demoDeals.filter((d) => isBlank(d.provider_inn)).length}`);
  console.log(`server keyword hits=${keywordHits.length}, rejected by local classifier=${rejected.length}`);

  // Buyer concentration coverage
  const buyerWindow = monthsBefore(now, 12);
  const buyerEntries = await reader.rows<RawDealRow>('deals-buyer');
  const filterMismatches = buyerEntries.filter((e) => e.row.customer_inn !== e.entry.query).length;
  console.log(`\nbuyer deal queries: ${new Set(buyerEntries.map((e) => e.entry.query)).size}, rows=${buyerEntries.length}, rows whose customer_inn != requested TIN: ${filterMismatches}`);
  let buyersWithEnough = 0;
  for (const lot of demoLots) {
    const tin = lot.seller_tin;
    const buyerDeals = deals.filter((d) => d.customer_inn === tin && (parseSourceDate(d.deal_date)?.getTime() ?? 0) >= buyerWindow.getTime());
    const byProvider = countBy(buyerDeals.filter((d) => !isBlank(d.provider_inn)), (d) => d.provider_inn!);
    const top = byProvider[0];
    if (buyerDeals.length >= MIN_BUYER_DEALS) buyersWithEnough++;
    const share = top ? pct(top[1], buyerDeals.length) : 'n/a';
    console.log(`  lot ${lot.id} buyer ${tin}: ${buyerDeals.length} deals/12m, top supplier share ${share}`);
  }
  console.log(`lots whose buyer has >= ${MIN_BUYER_DEALS} deals in 12 months: ${buyersWithEnough} / ${demoLots.length}`);

  console.log(`\n## Sample: open ${DEMO_CATEGORY} lots`);
  for (const t of demoLots.slice(0, 20)) {
    console.log(`  [${t.id}] ends ${t.end_date} | ${t.cost} ${t.currency_codeabc} | ${t.region_name ?? '∅'}/${t.district_name ?? '∅'} | ${t.name?.trim()}`);
  }
  console.log(`\n## Sample: ${DEMO_CATEGORY} deals (random 15)`);
  for (const d of sample(demoDeals, 15, 7)) console.log(`  [${d.deal_id}] ${d.deal_date} n=${d.participants_count} | ${d.category_name?.trim()}`);
  console.log(`\n## Sample: keyword hits rejected by classifier (random 15)`);
  for (const d of sample(rejected, 15, 11)) console.log(`  [${d.deal_id}] ${d.category_name?.trim()}`);

  // ---------------------------------------------------------------- verdict
  const go = demoLots.length >= GO_MIN_OPEN_LOTS && demoDeals.length >= GO_MIN_DEALS;
  console.log(`\n## Decision`);
  console.log(`open ${DEMO_CATEGORY} lots ${demoLots.length} (need >= ${GO_MIN_OPEN_LOTS}); ${DEMO_CATEGORY} deals ${demoDeals.length} (need >= ${GO_MIN_DEALS})`);
  console.log(go ? 'GO' : 'NO-GO');
}

await main();
