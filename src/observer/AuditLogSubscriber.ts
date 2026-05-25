import { Observer } from './Observer';
import { Logger } from '../logger/Logger';

export class AuditLogSubscriber implements Observer {
  private logger = Logger.getInstance();

  public onEvent(event: string, data: any): void {
    this.logger.info(`AuditLogSubscriber [AUDIT]: Captured Event "${event}". Payload: ${JSON.stringify(data)}`);
    // In a real application, this would write to a secure audit log table/database.
  }
}
