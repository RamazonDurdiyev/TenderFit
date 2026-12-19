/**
 * Writes raw API responses to disk, byte for byte, plus a manifest that records
 * exactly which request produced each file. The importer reads only from here,
 * which is what lets the demo run offline.
 *
 * Layout:
 *   data/snapshots/<runId>/manifest.json
 *   data/snapshots/<runId>/raw/<dataset>/<query>/<page>.json
 */

import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import type { HttpExchange } from '../http/polite-http-client.ts';

export type Dataset = 'tenders' | 'deals-recent' | 'deals-keyword' | 'deals-buyer';

export interface ManifestEntry {
  dataset: Dataset;
  query: string;
  page: number;
  file: string;
  method: string;
  url: string;
  requestBody: unknown;
  status: number;
  rows: number;
  totalCount: number;
  fetchedAt: string;
  durationMs: number;
  sha256: string;
}

export interface SnapshotManifest {
  runId: string;
  source: string;
  startedAt: string;
  finishedAt: string | null;
  status: 'running' | 'complete' | 'stopped';
  stopReason: string | null;
  policy: Record<string, unknown>;
  entries: ManifestEntry[];
}

export class SnapshotStore {
  readonly #dir: string;
  readonly #manifest: SnapshotManifest;

  private constructor(dir: string, manifest: SnapshotManifest) {
    this.#dir = dir;
    this.#manifest = manifest;
  }

  static async create(rootDir: string, source: string, policy: Record<string, unknown>): Promise<SnapshotStore> {
    const startedAt = new Date().toISOString();
    const runId = startedAt.replace(/[:.]/g, '-');
    const dir = path.join(rootDir, runId);
    await mkdir(dir, { recursive: true });
    const store = new SnapshotStore(dir, {
      runId,
      source,
      startedAt,
      finishedAt: null,
      status: 'running',
      stopReason: null,
      policy,
      entries: [],
    });
    await store.#flush();
    return store;
  }

  get directory(): string {
    return this.#dir;
  }

  async savePage(dataset: Dataset, query: string, page: number, rows: number, totalCount: number, exchange: HttpExchange): Promise<void> {
    const relative = path.posix.join('raw', dataset, query, `${String(page).padStart(4, '0')}.json`);
    const absolute = path.join(this.#dir, ...relative.split('/'));
    await mkdir(path.dirname(absolute), { recursive: true });
    await writeFile(absolute, exchange.bodyText, 'utf8');

    this.#manifest.entries.push({
      dataset,
      query,
      page,
      file: relative,
      method: exchange.method,
      url: exchange.url,
      requestBody: exchange.requestBody,
      status: exchange.status,
      rows,
      totalCount,
      fetchedAt: exchange.fetchedAt,
      durationMs: exchange.durationMs,
      sha256: createHash('sha256').update(exchange.bodyText, 'utf8').digest('hex'),
    });
    await this.#flush();
  }

  async finish(status: 'complete' | 'stopped', stopReason: string | null = null): Promise<void> {
    this.#manifest.status = status;
    this.#manifest.stopReason = stopReason;
    this.#manifest.finishedAt = new Date().toISOString();
    await this.#flush();
  }

  async #flush(): Promise<void> {
    await writeFile(path.join(this.#dir, 'manifest.json'), `${JSON.stringify(this.#manifest, null, 2)}\n`, 'utf8');
  }
}

/** Reads a finished snapshot. Used by reports and, later, by the importer. */
export class SnapshotReader {
  readonly directory: string;
  readonly manifest: SnapshotManifest;

  private constructor(directory: string, manifest: SnapshotManifest) {
    this.directory = directory;
    this.manifest = manifest;
  }

  static async open(directory: string): Promise<SnapshotReader> {
    const manifest = JSON.parse(await readFile(path.join(directory, 'manifest.json'), 'utf8')) as SnapshotManifest;
    return new SnapshotReader(directory, manifest);
  }

  /** Most recent snapshot by run id (run ids are ISO timestamps, so they sort). */
  static async latest(rootDir: string): Promise<SnapshotReader> {
    const runs = (await readdir(rootDir, { withFileTypes: true }))
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
    const last = runs.at(-1);
    if (!last) throw new Error(`No snapshots in ${rootDir}`);
    return SnapshotReader.open(path.join(rootDir, last));
  }

  async rows<T>(dataset: Dataset): Promise<Array<{ entry: ManifestEntry; row: T }>> {
    const out: Array<{ entry: ManifestEntry; row: T }> = [];
    for (const entry of this.manifest.entries.filter((e) => e.dataset === dataset)) {
      const text = await readFile(path.join(this.directory, ...entry.file.split('/')), 'utf8');
      for (const row of JSON.parse(text) as T[]) out.push({ entry, row });
    }
    return out;
  }
}
