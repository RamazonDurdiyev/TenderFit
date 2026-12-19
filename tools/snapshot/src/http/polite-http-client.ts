/**
 * Sequential, rate-limited HTTP client.
 *
 * Guarantees:
 * - one request in flight at a time;
 * - at least `minIntervalMs` between the start of consecutive requests;
 * - no credentials, cookies, or anti-bot headers are ever sent;
 * - 401/403, or a non-JSON answer where JSON was expected, stops the run
 *   (we never try to get around a login, CAPTCHA, or block).
 */

export interface PoliteHttpOptions {
  minIntervalMs: number;
  timeoutMs: number;
  maxRetries: number;
  backoffBaseMs: number;
  userAgent: string;
}

export interface HttpExchange {
  method: 'GET' | 'POST';
  url: string;
  requestBody: unknown;
  status: number;
  bodyText: string;
  fetchedAt: string;
  durationMs: number;
}

/** The source refused us. The run must stop; do not retry around it. */
export class SourceBlockedError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'SourceBlockedError';
    this.status = status;
  }
}

export class TransientHttpError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TransientHttpError';
  }
}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

export class PoliteHttpClient {
  readonly #options: PoliteHttpOptions;
  #lastRequestStartedAt = 0;
  #tail: Promise<unknown> = Promise.resolve();

  constructor(options: PoliteHttpOptions) {
    if (options.minIntervalMs < 1000) {
      throw new Error('minIntervalMs must be at least 1000 ms');
    }
    this.#options = options;
  }

  getJson(url: string): Promise<HttpExchange> {
    return this.#enqueue(() => this.#withRetries('GET', url, undefined));
  }

  postJson(url: string, body: unknown): Promise<HttpExchange> {
    return this.#enqueue(() => this.#withRetries('POST', url, body));
  }

  /** Serialises all calls, even if callers forget to await. */
  #enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = this.#tail.then(task, task);
    this.#tail = run.catch(() => undefined);
    return run;
  }

  async #withRetries(method: 'GET' | 'POST', url: string, body: unknown): Promise<HttpExchange> {
    let attempt = 0;
    for (;;) {
      try {
        return await this.#once(method, url, body);
      } catch (error) {
        if (!(error instanceof TransientHttpError) || attempt >= this.#options.maxRetries) {
          throw error;
        }
        attempt += 1;
        const waitMs = this.#options.backoffBaseMs * 2 ** (attempt - 1);
        console.warn(`  transient failure (${error.message}); retry ${attempt} in ${waitMs} ms`);
        await sleep(waitMs);
      }
    }
  }

  async #once(method: 'GET' | 'POST', url: string, body: unknown): Promise<HttpExchange> {
    const gap = this.#lastRequestStartedAt + this.#options.minIntervalMs - Date.now();
    if (gap > 0) await sleep(gap);
    this.#lastRequestStartedAt = Date.now();

    const headers: Record<string, string> = {
      Accept: 'application/json',
      'User-Agent': this.#options.userAgent,
    };
    if (body !== undefined) headers['Content-Type'] = 'application/json; charset=utf-8';

    const fetchedAt = new Date().toISOString();
    const started = performance.now();
    let response: Response;
    try {
      response = await fetch(url, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(this.#options.timeoutMs),
        redirect: 'error',
      });
    } catch (error) {
      throw new TransientHttpError(`network error: ${(error as Error).message}`);
    }
    const bodyText = await response.text();
    const durationMs = Math.round(performance.now() - started);

    if (response.status === 401 || response.status === 403) {
      throw new SourceBlockedError(`${method} ${url} answered ${response.status}; stopping`, response.status);
    }
    if (response.status === 429) {
      const retryAfterSec = Number(response.headers.get('retry-after'));
      if (Number.isFinite(retryAfterSec) && retryAfterSec > 0) await sleep(retryAfterSec * 1000);
      throw new TransientHttpError('429 Too Many Requests');
    }
    if (response.status >= 500) {
      throw new TransientHttpError(`HTTP ${response.status}`);
    }
    if (!response.ok) {
      throw new Error(`${method} ${url} answered ${response.status}: ${bodyText.slice(0, 200)}`);
    }
    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      // An HTML page where JSON is expected usually means a challenge or block page.
      throw new SourceBlockedError(`${method} ${url} returned ${contentType || 'no content type'}, not JSON; stopping`, response.status);
    }

    return { method, url, requestBody: body, status: response.status, bodyText, fetchedAt, durationMs };
  }
}
