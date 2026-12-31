/**
 * The rules for choosing one eSIM out of several. Only plain functions: no location, no API, no React.
 * That is why all the cases can be tested without a phone.
 */
import type { EsimListItemVM } from '@services/EsimService';

const CLEAR_WINNER_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

/** eSIMs that can work in this country now. "*" is the provider's mark for a global eSIM. */
export function matchEsimsByLocation(esims: EsimListItemVM[], countryCode: string): EsimListItemVM[] {
  const country = countryCode.toUpperCase();

  return esims.filter(esim => {
    // "to_activate" counts too. That is an eSIM bought before the trip, and it starts working on arrival.
    if (esim.status !== 'active' && esim.status !== 'to_activate') return false;

    const coverage = esim.coverage_country_codes ?? [];
    return coverage.includes('*') || coverage.includes(country);
  });
}

/** The eSIM that was used last comes first. If none was used, the newest one does. */
export function sortByUsagePriority(esims: EsimListItemVM[]): EsimListItemVM[] {
  return [...esims].sort(
    (a, b) => toTime(b.last_data_usage_at) - toTime(a.last_data_usage_at) || toTime(b.created_at) - toTime(a.created_at)
  );
}

/**
 * Returns an eSIM only when the data really points to one.
 * If two were used in the same week, the app would be guessing, so it returns null and the user is asked.
 */
export function getClearWinner(sortedEsims: EsimListItemVM[]): EsimListItemVM | null {
  const [first, second] = sortedEsims;
  if (!first) return null;
  if (!second) return first;
  if (!first.last_data_usage_at) return null;
  if (!second.last_data_usage_at) return first;

  const difference = toTime(first.last_data_usage_at) - toTime(second.last_data_usage_at);
  return difference > CLEAR_WINNER_DAYS * DAY_MS ? first : null;
}

function toTime(date?: string | null): number {
  return date ? new Date(date).getTime() : 0;
}
