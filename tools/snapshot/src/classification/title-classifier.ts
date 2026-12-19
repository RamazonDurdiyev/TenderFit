/**
 * Deterministic title classifier: normalise, then match dictionary stems at
 * word starts. Returns every category that matches; `[]` means unclassified.
 */

import type { CategoryDefinition } from './category-dictionary.ts';

const APOSTROPHES = /[\u02BB\u02BC\u2018\u2019\u0060\u00B4]/g;

export function normaliseTitle(title: string): string {
  return title
    .normalize('NFKC')
    .toLowerCase()
    .replace(APOSTROPHES, "'")
    .replace(/ё/g, 'е')
    .replace(/\s+/g, ' ')
    .trim();
}

const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const wordStart = (stem: string): RegExp => new RegExp(`(?:^|[^\\p{L}\\p{N}'])${escapeRegExp(stem)}`, 'u');

interface CompiledCategory {
  id: string;
  strong: RegExp[];
  weak: RegExp[];
  exclude: string[];
}

export class TitleClassifier {
  readonly #categories: CompiledCategory[];

  constructor(definitions: CategoryDefinition[]) {
    this.#categories = definitions.map((d) => ({
      id: d.id,
      strong: d.strong.map(wordStart),
      weak: d.weak.map(wordStart),
      exclude: d.exclude,
    }));
  }

  classify(title: string | null | undefined): string[] {
    if (!title) return [];
    const text = normaliseTitle(title);
    const matched: string[] = [];
    for (const category of this.#categories) {
      if (category.strong.some((re) => re.test(text))) {
        matched.push(category.id);
        continue;
      }
      if (category.weak.some((re) => re.test(text)) && !category.exclude.some((term) => text.includes(term))) {
        matched.push(category.id);
      }
    }
    return matched;
  }
}
