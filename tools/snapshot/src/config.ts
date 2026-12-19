/**
 * Configuration for the snapshot fetcher.
 *
 * Every value that controls how hard we touch the source lives here, so the
 * politeness policy can be reviewed in one place.
 */

export const SOURCE = {
  /** Public, login-free API used by the etender.uzex.uz web app (discovered in its JS bundle). */
  apiBase: 'https://apietender.uzex.uz',
  /** Public web app; lot pages live at `${webBase}/lot/{id}`. */
  webBase: 'https://etender.uzex.uz',
} as const;

export const POLITENESS = {
  /** Requests are strictly sequential, with at least this gap between them. Must stay >= 1000. */
  minIntervalMs: 1100,
  timeoutMs: 30_000,
  /** Retries only for transient failures (5xx, network, 429 with backoff). Never for 401/403. */
  maxRetries: 3,
  backoffBaseMs: 3_000,
  /** Generic client name. Never put personal or project contact data here. */
  userAgent: 'TenderFit-snapshot/0.1 (open-data research; sequential, rate-limited)',
} as const;

export const PAGING = {
  /** Largest page size verified to work against the live API. */
  pageSize: 200,
  /** Safety cap on any single paged query. */
  maxPagesPerQuery: 10,
} as const;

export const WINDOWS = {
  /** How far back category deals are collected (similar-deal statistics). */
  categoryDealsMonths: 24,
  /** How far back a buyer's deals are collected (buyer concentration uses the last 12). */
  buyerDealsMonths: 13,
  /** Pages of the unfiltered, most recent deals kept as a baseline for null rates. */
  recentDealPages: 10,
} as const;

/** Category whose data decides GO / NO-GO in the spike. */
export const DEMO_CATEGORY = 'furniture';
