export interface Observer {
  /**
   * Invoked when the Subject publishes an event.
   */
  onEvent(event: string, data: any): void;
}
