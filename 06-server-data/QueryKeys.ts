/**
 * Names of everything in the cache. They go from general to specific,
 * so clearing "esims" also clears the list, the details and the usage of every eSIM.
 */
export const queryKeys = {
  esims: {
    all: ['esims'] as const,
    list: () => [...queryKeys.esims.all, 'list'] as const,
    detail: (iccid: string) => [...queryKeys.esims.all, 'detail', iccid] as const,
    usage: (iccid: string) => [...queryKeys.esims.all, 'usage', iccid] as const,
  },

  orders: {
    all: ['orders'] as const,
    infinite: (pageSize: number) => [...queryKeys.orders.all, 'infinite', { pageSize }] as const,
    detail: (orderId: string) => [...queryKeys.orders.all, 'detail', orderId] as const,
  },

  // The catalog. It is the same for everyone, so it is the only part that stays after logout.
  packages: {
    all: ['packages'] as const,
    countries: (search?: string) => [...queryKeys.packages.all, 'countries', { search }] as const,
    country: (countryCode: string) => [...queryKeys.packages.all, 'country', countryCode] as const,
  },
};
