import { PaymentStrategy, PaymentResult } from './PaymentStrategy';
import { Logger } from '../logger/Logger';

export class PayPalPayment implements PaymentStrategy {
  private email: string;
  private logger = Logger.getInstance();

  constructor(email: string) {
    this.email = email;
  }

  public pay(amount: number): PaymentResult {
    this.logger.info(`PayPalPayment: Initiating PayPal checkout for $${amount} from account <${this.email}>`);

    const transactionId = `tx-pp-${Math.floor(100000 + Math.random() * 900000)}`;

    return {
      success: true,
      transactionId,
      details: `PayPal payment of $${amount} approved for account <${this.email}>`,
    };
  }
}
