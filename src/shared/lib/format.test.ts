import { describe, expect, it } from 'vitest';

import { formatAmount, formatDate, formatDateTime, formatMoney, formatRegion, formatTimeLeft } from './format';

const NBSP = '\u00A0';

describe('formatAmount / formatMoney', () => {
  it('groups thousands with non-breaking spaces', () => {
    expect(formatAmount(1882100000)).toBe(`1${NBSP}882${NBSP}100${NBSP}000`);
    expect(formatAmount(999)).toBe('999');
    expect(formatAmount(0)).toBe('0');
    expect(formatAmount(1234.6)).toBe(`1${NBSP}235`);
  });

  it("shows UZS as so'm and other currencies by code", () => {
    expect(formatMoney({ amount: 1000, currency: 'UZS' })).toBe(`1${NBSP}000${NBSP}so'm`);
    expect(formatMoney({ amount: 1000, currency: 'USD' })).toBe(`1${NBSP}000${NBSP}USD`);
    expect(formatMoney({ amount: 1000, currency: null })).toBe(`1${NBSP}000`);
  });
});

describe('formatDateTime', () => {
  it('renders in Tashkent time (UTC+5)', () => {
    expect(formatDateTime('2026-12-21T13:23:11.000Z')).toBe('21.12.2026 18:23');
    expect(formatDateTime('2026-12-31T20:00:00Z')).toBe('01.01.2027 01:00');
    expect(formatDate('2026-12-31T20:00:00Z')).toBe('01.01.2027');
  });
});

describe('formatTimeLeft', () => {
  it('uses API values without recomputing', () => {
    expect(formatTimeLeft({ isOpen: true, days: 2, hours: 1 })).toBe('2 kun 1 soat');
    expect(formatTimeLeft({ isOpen: true, days: 0, hours: 5 })).toBe('5 soat');
    expect(formatTimeLeft({ isOpen: false, days: 0, hours: 0 })).toBe('Yopilgan');
  });
});

describe('formatRegion', () => {
  it('falls back to district, then to "unknown"', () => {
    expect(formatRegion({ region: { key: 'samarqand', nameUz: 'Samarqand viloyati' }, district: 'X' })).toBe('Samarqand viloyati');
    expect(formatRegion({ region: null, district: 'Чилонзор тумани' })).toBe('Чилонзор тумани');
    expect(formatRegion({ region: null, district: null })).toBe("Hudud noma'lum");
  });
});
