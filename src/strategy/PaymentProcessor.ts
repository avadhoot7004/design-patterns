import { PaymentStrategy, PaymentResult } from './PaymentStrategy';
import { Logger } from '../logger/Logger';

export class PaymentProcessor {
  private strategy?: PaymentStrategy;
  private logger = Logger.getInstance();

  constructor(strategy?: PaymentStrategy) {
    if (strategy) {
      this.strategy = strategy;
    }
  }

  public setStrategy(strategy: PaymentStrategy): void {
    this.strategy = strategy;
  }

  /**
   * Delegates payment execution to the configured strategy.
   */
  public process(amount: number): PaymentResult {
    if (!this.strategy) {
      const errorMsg = 'PaymentProcessor: Payment strategy has not been set.';
      this.logger.info(`ERROR: ${errorMsg}`);
      throw new Error(errorMsg);
    }

    this.logger.info(`PaymentProcessor: Processing payment transaction of $${amount}...`);
    const result = this.strategy.pay(amount);

    if (result.success) {
      this.logger.info(`PaymentProcessor: Transaction successful! ID: ${result.transactionId}`);
    } else {
      this.logger.info(`ERROR: PaymentProcessor: Transaction failed!`);
    }

    return result;
  }
}
