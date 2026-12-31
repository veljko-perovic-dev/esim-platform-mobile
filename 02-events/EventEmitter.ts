/**
 * Lets parts of the app talk to each other without importing each other.
 */
import { logger } from '@utils/logger';
import type { AppEventPayloads } from './AppEvents';

type EventName = keyof AppEventPayloads;
type EventHandler<E extends EventName> = (payload: AppEventPayloads[E]) => void;

class EventEmitter {
  // One map holds handlers of all events, so the type is loose here and strict in the methods below.
  private handlers = new Map<EventName, EventHandler<never>[]>();

  /** Returns a function that stops listening. In React it goes straight into the cleanup of useEffect. */
  subscribe<E extends EventName>(event: E, handler: EventHandler<E>): () => void {
    this.handlers.set(event, [...(this.handlers.get(event) ?? []), handler as EventHandler<never>]);

    return () => {
      const remaining = (this.handlers.get(event) ?? []).filter(h => h !== handler);
      this.handlers.set(event, remaining);
    };
  }

  emit<E extends EventName>(event: E, payload: AppEventPayloads[E]): void {
    for (const handler of this.handlers.get(event) ?? []) {
      try {
        (handler as EventHandler<E>)(payload);
      } catch (error) {
        // On logout, for example, five parts clean up after the user. If one fails, the others still have to do it.
        logger.error(`Error in event handler for ${event}:`, error);
      }
    }
  }
}

export const appEventEmitter = new EventEmitter();
