/**
 * Display formatting. Pure functions; no locale data required, so output is
 * identical on server, browser and in tests.
 */

import type { LotSummary, Money } from '@/shared/api/contracts';
import { uz } from '@/i18n/uz';

const TASHKENT_TZ = 'Asia/Tashkent';
const NBSP = '\u00A0';

/** 1882100000 -> "1 882 100 000" (non-breaking spaces). */
export function formatAmount(amount: number): string {
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? '-' : '';
  return sign + String(Math.abs(rounded)).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
}

/** UZS is shown as "so'm"; other currencies by ISO code; unknown currency as the bare amount. */
export function formatMoney(money: Money): string {
  const amount = formatAmount(money.amount);
  if (money.currency === 'UZS') return `${amount}${NBSP}${uz.common.currencySom}`;
  return money.currency ? `${amount}${NBSP}${money.currency}` : amount;
}

const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: TASHKENT_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** ISO timestamp -> "21.12.2026 18:23" in Tashkent time. */
export function formatDateTime(iso: string): string {
  const parts = Object.fromEntries(dateTimeFormatter.formatToParts(new Date(iso)).map((p) => [p.type, p.value]));
  return `${parts.day}.${parts.month}.${parts.year} ${parts.hour}:${parts.minute}`;
}

/** ISO timestamp -> "21.12.2026" in Tashkent time. */
export function formatDate(iso: string): string {
  return formatDateTime(iso).slice(0, 10);
}

export function formatTimeLeft(timeLeft: LotSummary['timeLeft']): string {
  if (!timeLeft.isOpen) return uz.timeLeft.closed;
  if (timeLeft.days === 0) return uz.timeLeft.hours(timeLeft.hours);
  return uz.timeLeft.daysHours(timeLeft.days, timeLeft.hours);
}

export function formatRegion(lot: Pick<LotSummary, 'region' | 'district'>): string {
  return lot.region?.nameUz ?? lot.district ?? uz.common.regionUnknown;
}
