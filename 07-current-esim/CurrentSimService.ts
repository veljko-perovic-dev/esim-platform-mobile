/**
 * Finds out which eSIM the user needs in the country they are in.
 */
import { setCurrentSimApi, unsetCurrentSimApi } from '@api-client/EsimEndpoints';
import { getEsimPreference } from '@services/CurrentSimPreferencesStore';
import { handleError } from '@services/error/errorHelpers';
import { ErrorCategory, ErrorSeverity } from '@services/error/types';
import { getClearWinner, matchEsimsByLocation, sortByUsagePriority } from '@services/EsimMatcher';
import { fetchMyEsims, type EsimListItemVM } from '@services/EsimService';
import { getCurrentPositionSilent, reverseGeocode } from '@services/LocationService';

/** Why this eSIM was chosen. It is saved with the choice, so we can see how often the app decides alone. */
type SelectionReason = 'only-match' | 'preference' | 'usage' | 'manual';

export type DetectionResult =
  | { type: 'selected'; esim: EsimListItemVM }
  | { type: 'ask-user'; candidates: EsimListItemVM[]; countryCode: string }
  | { type: 'no-match' };

export async function setCurrentSim(esim: EsimListItemVM, reason: SelectionReason): Promise<void> {
  await setCurrentSimApi({ sim_iccid: esim.iccid, package_id: esim.package_id ?? '', reason });
}

export async function detectCurrentSim(): Promise<DetectionResult> {
  const countryCode = await getCountryCode();
  if (!countryCode) return { type: 'no-match' };

  const esims = await fetchMyEsims();

  const current = esims.find(esim => esim.is_current);
  if (current?.status === 'expired') await unsetCurrentSimApi();

  const candidates = sortByUsagePriority(matchEsimsByLocation(esims, countryCode));
  if (candidates.length === 0) return { type: 'no-match' };

  const choice = await choose(candidates, countryCode);
  if (!choice) return { type: 'ask-user', candidates, countryCode };

  // This runs every time the screen is opened. Most of the time nothing has changed, and there is nothing to send.
  if (!choice.esim.is_current) await setCurrentSim(choice.esim, choice.reason);

  return { type: 'selected', esim: choice.esim };
}

/** From the most certain reason to the least certain one. Returns null when none of them is good enough. */
async function choose(
  candidates: EsimListItemVM[],
  countryCode: string
): Promise<{ esim: EsimListItemVM; reason: SelectionReason } | null> {
  const [first] = candidates;
  if (first && candidates.length === 1) return { esim: first, reason: 'only-match' };

  // The user has already answered this question for this country, so the app does not ask again.
  const preference = await getEsimPreference(countryCode);
  const preferred = candidates.find(esim => esim.iccid === preference?.iccid);
  if (preferred) return { esim: preferred, reason: 'preference' };

  const winner = getClearWinner(candidates);
  return winner && { esim: winner, reason: 'usage' };
}

/** Only the country is needed, so a rough position is enough. It is faster than GPS and works indoors. */
async function getCountryCode(): Promise<string | null> {
  try {
    const coords = await getCurrentPositionSilent();
    if (!coords) return null;

    const [address] = await reverseGeocode(coords);
    return address?.isoCountryCode?.toUpperCase() ?? null;
  } catch (error) {
    // No location is not a problem for the user. They can still open any eSIM themselves.
    handleError(getCountryCode, error, ErrorCategory.UNKNOWN, ErrorSeverity.LOW);
    return null;
  }
}
