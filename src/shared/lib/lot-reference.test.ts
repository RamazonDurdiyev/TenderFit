import { describe, expect, it } from 'vitest';

import { parseLotReference } from './lot-reference';

describe('parseLotReference', () => {
  it.each([
    ['https://etender.uzex.uz/lot/529731', '529731'],
    ['http://etender.uzex.uz/lot/529731/', '529731'],
    ['https://etender.uzex.uz/lot/529731?tab=docs#top', '529731'],
    ['https://www.etender.uzex.uz/lot/529731', '529731'],
    ['etender.uzex.uz/lot/529731', '529731'],
    ['  529731  ', '529731'],
    ['000529731', '529731'],
    ['26110012529731', '26110012529731'],
    ['2611 0012 5297 31', '26110012529731'],
  ])('accepts %j', (input, ref) => {
    expect(parseLotReference(input)).toEqual({ ok: true, ref });
  });

  it.each([
    '',
    '   ',
    'abc',
    '0',
    '1234567890', // 10 digits: neither an id nor a display number
    '2611001252973', // 13 digits
    'https://evil.example/lot/529731',
    'https://etender.uzex.uz/deals-list',
    'https://etender.uzex.uz/lot/abc',
    'https://etender.uzex.uz/lot/529731/extra',
    '529731; DROP TABLE',
  ])('rejects %j', (input) => {
    expect(parseLotReference(input)).toEqual({ ok: false });
  });
});
