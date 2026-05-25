import { Observer } from './Observer';
import { Logger } from '../logger/Logger';

export class EventSubject {
  private observers: Map<string, Observer[]> = new Map();
  private logger = Logger.getInstance();

  /**
   * Registers a subscriber for a specific event type.
   */
  public subscribe(event: string, observer: Observer): void {
    if (!this.observers.has(event)) {
      this.observers.set(event, []);
    }
    this.observers.get(event)!.push(observer);
    this.logger.info(`EventSubject: Subscribed observer to event: "${event}"`);
  }

  /**
   * Unregisters a subscriber from a specific event type.
   */
  public unsubscribe(event: string, observer: Observer): void {
    const list = this.observers.get(event);
    if (list) {
      this.observers.set(event, list.filter((obs) => obs !== observer));
      this.logger.info(`EventSubject: Unsubscribed observer from event: "${event}"`);
    }
  }

  /**
   * Dispatches notifications to all subscribers of a specific event type.
   */
  public notify(event: string, data: any): void {
    const list = this.observers.get(event);
    if (list && list.length > 0) {
      this.logger.info(`EventSubject: Publishing event "${event}" to ${list.length} subscriber(s)`);
      for (const observer of list) {
        try {
          observer.onEvent(event, data);
        } catch (err) {
          this.logger.info(`ERROR: EventSubject: Error in observer onEvent call: ${(err as Error).message}`);
        }
      }
    }
  }
}
