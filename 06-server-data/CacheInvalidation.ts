/**
 * Decides which data is not true anymore after something happens in the app.
 * A screen that buys an eSIM does not have to know which other screens show eSIMs.
 */
import { AppEvents } from '@services/events/AppEvents';
import { appEventEmitter } from '@services/events/EventEmitter';
import { onlineManager, type QueryClient } from '@tanstack/react-query';
import { queryKeys } from './QueryKeys';

export class CacheInvalidationService {
  private unsubscribers: (() => void)[] = [];

  constructor(private queryClient: QueryClient) {}

  initialize() {
    this.unsubscribers = [
      appEventEmitter.subscribe(AppEvents.AUTH_LOGOUT, () => this.removeUserData()),

      // A new order usually means a new eSIM, so both lists are old now.
      appEventEmitter.subscribe(AppEvents.ORDER_COMPLETED, () => {
        this.queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
        this.queryClient.invalidateQueries({ queryKey: queryKeys.esims.all });
      }),

      appEventEmitter.subscribe(AppEvents.ESIM_UPDATED, ({ esimId }) => {
        this.queryClient.invalidateQueries({ queryKey: queryKeys.esims.detail(esimId) });
        this.queryClient.invalidateQueries({ queryKey: queryKeys.esims.usage(esimId) });
        this.queryClient.invalidateQueries({ queryKey: queryKeys.esims.list() });
      }),

      // React Query knows about the connection in a browser, but on a phone we have to tell it.
      appEventEmitter.subscribe(AppEvents.NETWORK_STATUS_CHANGED, state => {
        onlineManager.setOnline(state.isConnected && state.isInternetReachable);
      }),
    ];
  }

  cleanup() {
    this.unsubscribers.forEach(unsubscribe => unsubscribe());
    this.unsubscribers = [];
  }

  /**
   * Two people can use the same phone, and the second one must not see the orders of the first.
   * It removes everything except the catalog, and not a list of private keys. If someone adds a new kind of data
   * and forgets about this method, it will be removed too.
   */
  private removeUserData() {
    const [catalog] = queryKeys.packages.all;
    this.queryClient.removeQueries({ predicate: query => query.queryKey[0] !== catalog });
  }
}
