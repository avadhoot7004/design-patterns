import { PaymentStrategy, PaymentResult } from './PaymentStrategy';
import { Logger } from '../logger/Logger';

export class CreditCardPayment implements PaymentStrategy {
  private cardNumber: string;
  private cardHolder: string;
  private logger = Logger.getInstance();

  constructor(cardNumber: string, cardHolder: string) {
    this.cardNumber = cardNumber;
    this.cardHolder = cardHolder;
  }

  public pay(amount: number): PaymentResult {
    const maskedCard = `****-****-****-${this.cardNumber.slice(-4)}`;
    this.logger.info(`CreditCardPayment: Charging $${amount} to cardholder "${this.cardHolder}" (Card: ${maskedCard})`);

    const transactionId = `tx-cc-${Math.floor(100000 + Math.random() * 900000)}`;

    return {
      success: true,
      transactionId,
      details: `Charged $${amount} to Card ${maskedCard} for ${this.cardHolder}`,
    };
  }
}
