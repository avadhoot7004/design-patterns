import { Observer } from './Observer';
import { NotificationFactory } from '../notification/NotificationFactory';
import { Logger } from '../logger/Logger';

export class EmailAlertSubscriber implements Observer {
  private emailRecipient: string;
  private logger = Logger.getInstance();

  constructor(emailRecipient: string) {
    this.emailRecipient = emailRecipient;
  }

  public onEvent(event: string, data: any): void {
    this.logger.info(`EmailAlertSubscriber: Event "${event}" detected. Dispatching customer alert...`);

    try {
      const emailNotifier = NotificationFactory.createNotification('email');
      const invoiceMessage = `Payment Received! Transaction ID: ${data.transactionId || 'N/A'}. Details: ${data.details || 'N/A'}`;
      
      emailNotifier.send(this.emailRecipient, invoiceMessage);
    } catch (err) {
      this.logger.info(`ERROR: EmailAlertSubscriber: Failed to dispatch notification: ${(err as Error).message}`);
    }
  }
}
