import type { CurrencyCode } from '../types/domain';

export const CURRENCY_CONFIG: Record<CurrencyCode, { symbol: string; rate: number; label: string }> = {
  USD: { symbol: '$', rate: 1, label: 'USD $' },
  EUR: { symbol: '€', rate: 0.92, label: 'EUR €' },
  GBP: { symbol: '£', rate: 0.79, label: 'GBP £' },
  INR: { symbol: '₹', rate: 84.5, label: 'INR ₹' },
};

export function formatCurrencyFromUsd(usdAmount: number, currency: CurrencyCode = 'USD'): string {
  const cfg = CURRENCY_CONFIG[currency] ?? CURRENCY_CONFIG.USD;
  const converted = Math.round(usdAmount * cfg.rate);
  if (currency === 'INR') {
    return `${cfg.symbol}${converted.toLocaleString('en-IN')}`;
  }
  return `${cfg.symbol}${converted.toLocaleString('en-US')}`;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function formatDateShort(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDateMonthYear(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export function calcForecastValue(baseValue: number, cagrPct: number, years: number): number {
  return Number((baseValue * Math.pow(1 + cagrPct / 100, years)).toFixed(2));
}
