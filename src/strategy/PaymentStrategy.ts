export interface PaymentResult {
  success: boolean;
  transactionId: string;
  details: string;
}

export interface PaymentStrategy {
  /**
   * Executes a payment transaction for a given amount.
   */
  pay(amount: number): PaymentResult;
}
