/**
 * Turns what a user pastes into a lot reference the API accepts:
 * a numeric lot id or a 14-digit display number.
 *
 * Accepted:
 *   https://etender.uzex.uz/lot/529731   (any path ending in /lot/{id}, with or without query/hash)
 *   529731                               (lot id, 1–9 digits)
 *   26110012529731                       (display number, 14 digits; inner spaces allowed)
 */

const SOURCE_HOST = 'etender.uzex.uz';
const LOT_PATH = /\/lot\/(\d{1,9})\/?$/;
const LOT_ID = /^\d{1,9}$/;
const DISPLAY_NO = /^\d{14}$/;

export type LotReferenceResult = { ok: true; ref: string } | { ok: false };

export function parseLotReference(input: string): LotReferenceResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false };

  if (/^https?:\/\//i.test(trimmed) || trimmed.toLowerCase().startsWith(SOURCE_HOST)) {
    return parseUrl(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
  }

  const digits = trimmed.replace(/\s+/g, '');
  if (LOT_ID.test(digits) || DISPLAY_NO.test(digits)) {
    return normaliseNumber(digits);
  }
  return { ok: false };
}

function parseUrl(raw: string): LotReferenceResult {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return { ok: false };
  }
  if (url.hostname !== SOURCE_HOST && url.hostname !== `www.${SOURCE_HOST}`) return { ok: false };
  const match = LOT_PATH.exec(url.pathname);
  return match?.[1] ? normaliseNumber(match[1]) : { ok: false };
}

function normaliseNumber(digits: string): LotReferenceResult {
  // Leading zeros are not meaningful in lot ids; "0" alone is not a lot.
  const ref = DISPLAY_NO.test(digits) ? digits : String(Number(digits));
  return ref === '0' ? { ok: false } : { ok: true, ref };
}
