/**
 * Rules for all data that comes from the API: how long it is fresh and when a request is sent again.
 */
import { ApiRequestError } from '@api-client/ApiRequestError';
import { networkMonitor } from '@services/NetworkMonitor';
import { QueryClient } from '@tanstack/react-query';
import { CacheInvalidationService } from './CacheInvalidation';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,

      retry: (failureCount, error) => {
        if (!networkMonitor.isOnline()) return false;
        // 404 will be 404 the second time too. Only a server or connection problem is worth another try.
        if (error instanceof ApiRequestError && error.isClientError) return false;
        return failureCount < 3;
      },
      // 1, 2, 4 seconds. If the server is overloaded, phones that try again at once only make it worse.
      retryDelay: attempt => Math.min(1000 * 2 ** attempt, 30_000),
    },
    mutations: {
      // A purchase can succeed while its answer gets lost on the way.
      // A second try would then buy the same thing twice, so the user decides, not the app.
      retry: false,
    },
  },
});

new CacheInvalidationService(queryClient).initialize();
