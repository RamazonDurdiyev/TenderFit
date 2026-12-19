/**
 * The source returns local Tashkent timestamps without an offset
 * (e.g. "2026-12-21T08:01:11"). Uzbekistan is UTC+5 with no DST.
 */
export function parseSourceDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const hasOffset = /[zZ]|[+-]\d{2}:?\d{2}$/.test(value);
  const date = new Date(hasOffset ? value : `${value}+05:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function monthsBefore(date: Date, months: number): Date {
  const result = new Date(date);
  result.setUTCMonth(result.getUTCMonth() - months);
  return result;
}
