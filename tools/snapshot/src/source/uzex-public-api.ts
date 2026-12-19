/**
 * Adapter for the public, login-free list endpoints of etender.uzex.uz.
 *
 * Endpoints and request bodies were taken from the site's own Angular bundle
 * (`main.*.js`, services `getLots`, `getDeals`, `getLot`) and verified against
 * live responses on 2026-12-19. See docs/data-source.md.
 *
 * Field names below are exactly what the API returns. Mapping to domain names
 * (customerTin, estimatedCost, ...) happens in the importer, not here.
 */

import type { HttpExchange, PoliteHttpClient } from '../http/polite-http-client.ts';

/** Row of POST /api/common/TradeList (open tenders and competitive selections). */
export interface RawTenderRow {
  rn: number;
  id: number;
  display_no: string | null;
  total_count: number;
  name: string | null;
  start_date: string | null;
  end_date: string | null;
  clarific_date: string | null;
  cost: number | null;
  seller_name: string | null;
  seller_tin: string | null;
  region_name: string | null;
  district_name: string | null;
  seller_id: number | null;
  category_name: string | null;
  currency_id: number | null;
  currency_name: string | null;
  currency_code123: string | null;
  currency_codeabc: string | null;
  type_id: number | null;
}

/** Row of POST /api/common/DealsList (completed deals). Only fields we use are typed. */
export interface RawDealRow {
  rn: number;
  total_count: number;
  deal_id: number;
  trade_id: number | null;
  display_no: string | null;
  deal_date: string | null;
  start_cost: number | null;
  deal_cost: number | null;
  currency_name: string | null;
  participants_count: number | null;
  customer_name: string | null;
  customer_inn: string | null;
  customer_type_name: string | null;
  provider_name: string | null;
  provider_inn: string | null;
  deal_status_name: string | null;
  /** Despite the name, this holds the lot title. */
  category_name: string | null;
  [extra: string]: unknown;
}

export interface DealsFilter {
  keyword?: string;
  customerTin?: string;
}

export interface Page<T> {
  rows: T[];
  totalCount: number;
  /** Highest `rn` on the page. Paging is complete once it reaches `totalCount`. */
  lastRn: number;
  exchange: HttpExchange;
}

export class UzexPublicApi {
  readonly #http: PoliteHttpClient;
  readonly #apiBase: string;
  readonly #webBase: string;

  constructor(http: PoliteHttpClient, apiBase: string, webBase: string) {
    this.#http = http;
    this.#apiBase = apiBase;
    this.#webBase = webBase;
  }

  /** Rows are 1-based and inclusive, as the API expects (`From`, `To`). */
  async listOpenTenders(from: number, to: number): Promise<Page<RawTenderRow>> {
    const body = { From: from, To: to, System_Id: 0 };
    return this.#page<RawTenderRow>(`${this.#apiBase}/api/common/TradeList`, body);
  }

  /**
   * Rows `from..to`, both inclusive.
   *
   * Unlike TradeList, DealsList treats `To` as EXCLUSIVE (verified 2026-12-19:
   * From=1,To=200 -> rn 1..199; From=201,To=400 -> rn 201..399), so we send
   * `to + 1`. A deal can also appear as several rows with the same `rn` and
   * `deal_id`, so page length is not a reliable end-of-data signal; use `lastRn`.
   * Deduplicate by `deal_id` downstream.
   */
  async listDeals(from: number, to: number, filter: DealsFilter = {}): Promise<Page<RawDealRow>> {
    // The web app sends `currencyId: +undefined`, which serialises to null.
    const body: Record<string, unknown> = { From: from, To: to + 1, System_Id: 0, currencyId: null };
    if (filter.keyword) body.Keyword = filter.keyword;
    if (filter.customerTin) body.CustomerTin = filter.customerTin;
    return this.#page<RawDealRow>(`${this.#apiBase}/api/common/DealsList`, body);
  }

  lotUrl(tradeId: number): string {
    return `${this.#webBase}/lot/${tradeId}`;
  }

  async #page<T extends { total_count: number; rn: number }>(url: string, body: unknown): Promise<Page<T>> {
    const exchange = await this.#http.postJson(url, body);
    const parsed: unknown = JSON.parse(exchange.bodyText);
    if (!Array.isArray(parsed)) {
      throw new Error(`Expected a JSON array from ${url}, got ${typeof parsed}`);
    }
    const rows = parsed as T[];
    const lastRn = rows.reduce((max, row) => Math.max(max, row.rn), 0);
    return { rows, totalCount: rows[0]?.total_count ?? 0, lastRn, exchange };
  }
}
