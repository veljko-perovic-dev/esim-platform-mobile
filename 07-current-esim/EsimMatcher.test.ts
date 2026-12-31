import type { EsimListItemVM } from '@services/EsimService';
import { getClearWinner, matchEsimsByLocation, sortByUsagePriority } from '../EsimMatcher';

const createEsim = (overrides: Partial<EsimListItemVM>) =>
  ({
    status: 'active',
    coverage_country_codes: ['US'],
    created_at: '2024-01-01T00:00:00Z',
    last_data_usage_at: null,
    ...overrides,
  }) as EsimListItemVM;

const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

const ids = (esims: EsimListItemVM[]) => esims.map(esim => esim.id);

describe('matchEsimsByLocation', () => {
  it('takes eSIMs for this country, regional and global ones', () => {
    const esims = [
      createEsim({ id: 'country', coverage_country_codes: ['US'] }),
      createEsim({ id: 'region', coverage_country_codes: ['CA', 'US'] }),
      createEsim({ id: 'global', coverage_country_codes: ['*'] }),
      createEsim({ id: 'other', coverage_country_codes: ['DE'] }),
    ];

    expect(ids(matchEsimsByLocation(esims, 'us'))).toEqual(['country', 'region', 'global']);
  });

  it('takes an eSIM that is waiting for the trip, but not an expired one', () => {
    const esims = [createEsim({ id: 'waiting', status: 'to_activate' }), createEsim({ id: 'old', status: 'expired' })];

    expect(ids(matchEsimsByLocation(esims, 'US'))).toEqual(['waiting']);
  });
});

describe('sortByUsagePriority', () => {
  it('puts the last used eSIM first and does not change the original list', () => {
    const esims = [
      createEsim({ id: 'new', created_at: '2024-06-01T00:00:00Z' }),
      createEsim({ id: 'used', last_data_usage_at: daysAgo(1) }),
    ];

    expect(ids(sortByUsagePriority(esims))).toEqual(['used', 'new']);
    expect(ids(esims)).toEqual(['new', 'used']);
  });
});

describe('getClearWinner', () => {
  it('chooses the only eSIM that was used', () => {
    const esims = [createEsim({ id: 'used', last_data_usage_at: daysAgo(1) }), createEsim({ id: 'unused' })];

    expect(getClearWinner(esims)?.id).toBe('used');
  });

  it('chooses the first one when the second was not used for more than a week', () => {
    const esims = [
      createEsim({ id: 'today', last_data_usage_at: daysAgo(0) }),
      createEsim({ id: 'old', last_data_usage_at: daysAgo(8) }),
    ];

    expect(getClearWinner(esims)?.id).toBe('today');
  });

  it('does not guess when both were used this week, or when none was used', () => {
    const bothUsed = [
      createEsim({ id: '1', last_data_usage_at: daysAgo(0) }),
      createEsim({ id: '2', last_data_usage_at: daysAgo(3) }),
    ];

    expect(getClearWinner(bothUsed)).toBeNull();
    expect(getClearWinner([createEsim({ id: '1' }), createEsim({ id: '2' })])).toBeNull();
  });
});
