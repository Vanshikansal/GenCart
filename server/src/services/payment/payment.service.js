import StripePaymentProvider from './StripePaymentProvider.js';

class PaymentService {
  constructor() {
    // Default provider is Stripe (can be swapped via setProvider for PayPal, Adyen, etc.)
    this.provider = new StripePaymentProvider();
  }

  setProvider(newProvider) {
    this.provider = newProvider;
  }

  async createPaymentIntent({ amount, currency = 'usd', metadata = {} }) {
    return this.provider.createPaymentIntent({ amount, currency, metadata });
  }

  async verifyPayment(transactionId) {
    return this.provider.verifyPayment(transactionId);
  }

  async constructWebhookEvent(payload, signature) {
    return this.provider.constructWebhookEvent(payload, signature);
  }
}

export const paymentService = new PaymentService();
export default paymentService;
