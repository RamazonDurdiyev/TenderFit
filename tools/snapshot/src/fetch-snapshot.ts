/**
 * Fetches a raw snapshot of public etender.uzex.uz data.
 *
 *   node tools/snapshot/src/fetch-snapshot.ts
 *
 * Stages (strictly sequential, one request at a time):
 *   1. tenders        all open tenders
 *   2. deals-recent   most recent deals, unfiltered (baseline for null rates)
 *   3. deals-keyword  deals whose title matches DEMO_CATEGORY server keywords
 *   4. deals-buyer    recent deals of every buyer with an open DEMO_CATEGORY lot
 *
 * Output: data/snapshots/<runId>/ (see snapshot-store.ts).
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { CATEGORIES } from './classification/category-dictionary.ts';
import { TitleClassifier } from './classification/title-classifier.ts';
import { DEMO_CATEGORY, PAGING, POLITENESS, SOURCE, WINDOWS } from './config.ts';
import { PoliteHttpClient, SourceBlockedError } from './http/polite-http-client.ts';
import { monthsBefore, parseSourceDate } from './source/source-time.ts';
import { type DealsFilter, type RawDealRow, type RawTenderRow, UzexPublicApi } from './source/uzex-public-api.ts';
import { type Dataset, SnapshotStore } from './snapshot/snapshot-store.ts';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const SNAPSHOT_ROOT = path.join(REPO_ROOT, 'data', 'snapshots');

interface PagedDealsOptions {
  dataset: Dataset;
  query: string;
  filter: DealsFilter;
  maxPages: number;
  /** Stop paging once the oldest row on a page is older than this. */
  notBefore?: Date;
}

class SnapshotJob {
  readonly #api: UzexPublicApi;
  readonly #store: SnapshotStore;
  readonly #classifier = new TitleClassifier(CATEGORIES);

  constructor(api: UzexPublicApi, store: SnapshotStore) {
    this.#api = api;
    this.#store = store;
  }

  async run(): Promise<void> {
    const tenders = await this.#fetchTenders();
    await this.#fetchDeals({ dataset: 'deals-recent', query: 'all', filter: {}, maxPages: WINDOWS.recentDealPages });

    const category = CATEGORIES.find((c) => c.id === DEMO_CATEGORY);
    if (!category) throw new Error(`Unknown DEMO_CATEGORY ${DEMO_CATEGORY}`);
    const now = new Date();

    for (const [index, keyword] of category.serverKeywords.entries()) {
      await this.#fetchDeals({
        dataset: 'deals-keyword',
        query: `${String(index + 1).padStart(2, '0')}-${asciiSlug(keyword)}`,
        filter: { keyword },
        maxPages: PAGING.maxPagesPerQuery,
        notBefore: monthsBefore(now, WINDOWS.categoryDealsMonths),
      });
    }

    const buyerTins = [
      ...new Set(
        tenders
          .filter((t) => this.#classifier.classify(t.name).includes(DEMO_CATEGORY))
          .map((t) => t.seller_tin)
          .filter((tin): tin is string => Boolean(tin)),
      ),
    ].sort();
    console.log(`Buyers with an open ${DEMO_CATEGORY} lot: ${buyerTins.length}`);
    for (const tin of buyerTins) {
      await this.#fetchDeals({
        dataset: 'deals-buyer',
        query: tin,
        filter: { customerTin: tin },
        maxPages: 5,
        notBefore: monthsBefore(now, WINDOWS.buyerDealsMonths),
      });
    }
  }

  async #fetchTenders(): Promise<RawTenderRow[]> {
    const all: RawTenderRow[] = [];
    for (let page = 1; ; page++) {
      const from = (page - 1) * PAGING.pageSize + 1;
      const result = await this.#api.listOpenTenders(from, from + PAGING.pageSize - 1);
      await this.#store.savePage('tenders', 'open', page, result.rows.length, result.totalCount, result.exchange);
      all.push(...result.rows);
      console.log(`tenders p${page}: ${result.rows.length} rows (total ${result.totalCount})`);
      if (result.rows.length === 0 || result.lastRn >= result.totalCount) break;
      if (page >= 50) throw new Error('Tender paging did not terminate; aborting');
    }
    return all;
  }

  async #fetchDeals(options: PagedDealsOptions): Promise<void> {
    for (let page = 1; page <= options.maxPages; page++) {
      const from = (page - 1) * PAGING.pageSize + 1;
      const result = await this.#api.listDeals(from, from + PAGING.pageSize - 1, options.filter);
      await this.#store.savePage(options.dataset, options.query, page, result.rows.length, result.totalCount, result.exchange);
      console.log(`${options.dataset}/${options.query} p${page}: ${result.rows.length} rows (total ${result.totalCount})`);

      // Page length is unreliable (duplicate rows), so finish on rn coverage.
      if (result.rows.length === 0 || result.lastRn >= result.totalCount) return;
      if (options.notBefore && oldestDealDate(result.rows) < options.notBefore) return;
    }
  }
}

function oldestDealDate(rows: RawDealRow[]): Date {
  const times = rows.map((r) => parseSourceDate(r.deal_date)?.getTime()).filter((t): t is number => t !== undefined);
  return new Date(times.length ? Math.min(...times) : 0);
}

function asciiSlug(term: string): string {
  const ascii = term.replace(/[^a-z0-9]+/gi, '');
  return ascii || `u${[...term].map((c) => c.codePointAt(0)!.toString(16)).join('')}`;
}

async function main(): Promise<void> {
  const http = new PoliteHttpClient(POLITENESS);
  const api = new UzexPublicApi(http, SOURCE.apiBase, SOURCE.webBase);
  const store = await SnapshotStore.create(SNAPSHOT_ROOT, SOURCE.webBase, { ...POLITENESS, ...PAGING, ...WINDOWS, demoCategory: DEMO_CATEGORY });
  console.log(`Snapshot -> ${store.directory}`);

  try {
    await new SnapshotJob(api, store).run();
    await store.finish('complete');
    console.log('Done.');
  } catch (error) {
    const reason = error instanceof SourceBlockedError ? `blocked: ${error.message}` : `error: ${(error as Error).message}`;
    await store.finish('stopped', reason);
    console.error(`Stopped (${reason}). Partial snapshot kept for inspection.`);
    process.exitCode = 1;
  }
}

await main();
