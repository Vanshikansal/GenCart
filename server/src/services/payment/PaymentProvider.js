export class PaymentProvider {
  /**
   * @param {Object} options
   * @param {number} options.amount - In major units (e.g., dollars)
   * @param {string} options.currency - ISO code (e.g. 'usd')
   * @param {Object} options.metadata - Order number, customerId, etc.
   * @returns {Promise<{ clientSecret: string, transactionId: string, status: string }>}
   */
  async createPaymentIntent(_options) {
    throw new Error('createPaymentIntent must be implemented by payment provider');
  }

  /**
   * @param {string} _transactionId
   * @returns {Promise<{ status: string, amount: number }>}
   */
  async verifyPayment(_transactionId) {
    throw new Error('verifyPayment must be implemented by payment provider');
  }

  /**
   * @param {any} _payload
   * @param {string} _signature
   * @returns {Promise<{ type: string, data: any }>}
   */
  async constructWebhookEvent(_payload, _signature) {
    throw new Error('constructWebhookEvent must be implemented by payment provider');
  }
}

export default PaymentProvider;
