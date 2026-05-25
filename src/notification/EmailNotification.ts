import { Notification } from './Notification';
import { Logger } from '../logger/Logger';

export class EmailNotification implements Notification {
  private logger = Logger.getInstance();

  public send(recipient: string, message: string): void {
    this.logger.info(`Sending Email to <${recipient}>: "${message}"`);
    // In a real application, integration with an SMTP/Email API would go here.
  }
}
