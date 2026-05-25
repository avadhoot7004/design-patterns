import { Notification } from './Notification';
import { EmailNotification } from './EmailNotification';
import { Logger } from '../logger/Logger';

export type NotificationType = 'email';

export class NotificationFactory {
  private static logger = Logger.getInstance();

  /**
   * Factory method to produce concrete Notification objects.
   * Ensures centralized creation and instantiation logic.
   */
  public static createNotification(type: NotificationType): Notification {
    this.logger.info(`NotificationFactory: Creating a notification client of type "${type}"`);

    switch (type) {
      case 'email':
        return new EmailNotification();
      default:
        const errorMessage = `Unknown notification type: ${type}`;
        this.logger.info(`ERROR: ${errorMessage}`);
        throw new Error(errorMessage);
    }
  }
}
