/**
 * SYNTHETIC test fixtures. NOT real procurement records.
 *
 * Shapes follow the backend contract (backend TZ §8). Names, numbers and URLs
 * are made up and marked "SYNTHETIC" so they can never be mistaken for data.
 */

import type { LotListResponse, LotSummary, ReferenceResponse, VerdictResponse } from '@/shared/api/contracts';

const META = { dataAsOf: '2026-12-19T11:27:52.035Z', now: '2026-12-19T11:27:52.035Z' };

export const syntheticReference: ReferenceResponse = {
  categories: [
    { id: 'furniture', labelUz: 'Mebel' },
    { id: 'construction', labelUz: "Qurilish va ta'mirlash" },
  ],
  regions: [
    { key: 'toshkent-sh', nameUz: 'Toshkent shahri' },
    { key: 'samarqand', nameUz: 'Samarqand viloyati' },
  ],
  defaults: { category: 'furniture', currency: 'UZS' },
};

export function syntheticLot(overrides: Partial<LotSummary> = {}): LotSummary {
  return {
    id: 1001,
    displayNo: '99990000001001',
    title: 'SYNTHETIC lot: office chairs',
    customer: { name: 'SYNTHETIC buyer LLC', tin: '000000001' },
    budget: { amount: 150000000, currency: 'UZS' },
    region: { key: 'samarqand', nameUz: 'Samarqand viloyati' },
    district: null,
    categories: [{ id: 'furniture', labelUz: 'Mebel' }],
    startAt: '2026-12-14T13:00:00.000Z',
    endAt: '2026-12-21T13:00:00.000Z',
    timeLeft: { isOpen: true, days: 2, hours: 1 },
    sourceUrl: 'https://example.test/lot/1001',
    ...overrides,
  };
}

export const syntheticLotList: LotListResponse = {
  items: [
    { lot: syntheticLot(), verdict: { verdict: 'EHTIYOT_BOL', counts: { good: 3, warn: 2, block: 0, unknown: 1 } } },
    {
      lot: syntheticLot({ id: 1002, displayNo: '99990000001002', title: 'SYNTHETIC lot: school desks', region: null, district: 'SYNTHETIC district' }),
      verdict: { verdict: 'KIR', counts: { good: 5, warn: 1, block: 0, unknown: 0 } },
    },
  ],
  page: 1,
  pageSize: 20,
  total: 2,
  meta: META,
};

export const syntheticVerdict: VerdictResponse = {
  lot: syntheticLot(),
  verdict: 'EHTIYOT_BOL',
  competitionLevel: 'orta',
  signals: [
    { key: 'category', status: 'GOOD', reasonKey: 'signal.category.good', reasonParams: {}, reasonUz: 'SYNTHETIC reason: category matches.', evidence: { facts: [], sources: [] }, sampleSize: null },
    {
      key: 'timeLeft', status: 'WARN', reasonKey: 'signal.timeLeft.warn', reasonParams: { days: 2 }, reasonUz: 'SYNTHETIC reason: 2 days left.',
      evidence: { facts: [{ labelUz: 'Tugash vaqti', value: '21.12.2026 18:00' }], sources: [{ labelUz: 'Lot sahifasi', url: 'https://example.test/lot/1001' }] }, sampleSize: null,
    },
    { key: 'budget', status: 'WARN', reasonKey: 'signal.budget.warn', reasonParams: { ratio: 1.5 }, reasonUz: 'SYNTHETIC reason: budget is 1.5x your maximum.', evidence: { facts: [], sources: [] }, sampleSize: null },
    { key: 'region', status: 'GOOD', reasonKey: 'signal.region.good', reasonParams: {}, reasonUz: 'SYNTHETIC reason: region matches.', evidence: { facts: [], sources: [] }, sampleSize: null },
    {
      key: 'competition', status: 'GOOD', reasonKey: 'signal.competition.good', reasonParams: { median: 3, n: 42 }, reasonUz: 'SYNTHETIC reason: median 3 participants.',
      evidence: {
        facts: [{ labelUz: 'Davr', value: "so'nggi 24 oy" }],
        sources: [1, 2, 3, 4, 5].map((i) => ({ labelUz: `SYNTHETIC deal #${i}`, url: `https://example.test/lot/${2000 + i}` })),
      },
      sampleSize: 42,
    },
    { key: 'buyerConcentration', status: 'UNKNOWN', reasonKey: 'signal.buyer.unknown', reasonParams: { n: 3 }, reasonUz: 'SYNTHETIC reason: too few buyer deals.', evidence: { facts: [], sources: [] }, sampleSize: 3 },
  ],
  similarDeals: {
    category: { id: 'furniture', labelUz: 'Mebel' },
    windowMonths: 24,
    total: 42,
    items: [
      {
        id: 3001, title: 'SYNTHETIC deal: cabinets', customerName: 'SYNTHETIC buyer 2', providerName: 'SYNTHETIC supplier',
        startCost: { amount: 100000000, currency: 'UZS' }, dealCost: { amount: 95000000, currency: 'UZS' },
        participantsCount: 3, dealAt: '2026-11-02T11:00:00.000Z', sourceUrl: 'https://example.test/lot/3001',
      },
    ],
  },
  checklist: [
    { key: 'checklist.docs', textUz: 'SYNTHETIC checklist: read the documents.', scope: 'GENERAL' },
    { key: 'checklist.deposit', textUz: 'SYNTHETIC checklist: check the deposit.', scope: 'GENERAL' },
  ],
  disclaimerUz: 'Bu tavsiya. Yakuniy qaror sizniki.',
  meta: META,
};

export const syntheticProfile = { categories: ['furniture'], regions: ['samarqand'], maxContractValue: 100000000 };
