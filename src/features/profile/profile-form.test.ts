import { describe, expect, it } from 'vitest';

import { parseAmountInput, validateProfileForm } from './profile-form';

describe('parseAmountInput', () => {
  it('keeps digits only', () => {
    expect(parseAmountInput('1\u00A0882 100 000')).toBe(1882100000);
    expect(parseAmountInput("500 000 so'm")).toBe(500000);
    expect(parseAmountInput('')).toBeNull();
    expect(parseAmountInput('abc')).toBeNull();
  });
});

describe('validateProfileForm', () => {
  it('requires at least one category and a positive value', () => {
    expect(validateProfileForm([], null)).toEqual({ categories: expect.any(String), maxContractValue: expect.any(String) });
    expect(validateProfileForm(['furniture'], 0)).toEqual({ maxContractValue: expect.any(String) });
    expect(validateProfileForm(['furniture'], 1)).toEqual({});
  });

  it('enforces the same upper bounds as the backend', () => {
    expect(validateProfileForm(Array.from({ length: 11 }, (_, i) => `c${i}`), 1)).toHaveProperty('categories');
    expect(validateProfileForm(['furniture'], 1e13)).toEqual({});
    expect(validateProfileForm(['furniture'], 1e13 + 1)).toHaveProperty('maxContractValue');
  });
});
