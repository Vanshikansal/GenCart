import crypto from 'crypto';
import Stripe from 'stripe';
import PaymentProvider from './PaymentProvider.js';
import logger from '../../utils/logger.js';

export class StripePaymentProvider extends PaymentProvider {
  constructor() {
    super();
    this.apiKey = process.env.STRIPE_SECRET_KEY;
    this.webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (this.apiKey) {
      this.stripe = new Stripe(this.apiKey, { apiVersion: '2023-10-16' });
      logger.info('StripePaymentProvider initialized with live/test API credentials');
    } else {
      this.stripe = null;
      logger.info('StripePaymentProvider running in simulated Test Mode (no external key required)');
    }
  }

  async createPaymentIntent({ amount, currency = 'usd', metadata = {} }) {
    const amountInCents = Math.round(amount * 100);

    if (this.stripe) {
      try {
        const intent = await this.stripe.paymentIntents.create({
          amount: amountInCents,
          currency: currency.toLowerCase(),
          metadata,
          payment_method_types: ['card'],
        });

        return {
          transactionId: intent.id,
          clientSecret: intent.client_secret,
          status: intent.status,
          amount,
          currency,
        };
      } catch (err) {
        logger.error('Stripe API error:', err.message);
        throw err;
      }
    }

    // Simulated Stripe Sandbox Fallback (Zero external setup needed!)
    const simulatedId = `pi_test_${crypto.randomBytes(12).toString('hex')}`;
    const simulatedClientSecret = `${simulatedId}_secret_${crypto.randomBytes(16).toString('hex')}`;

    return {
      transactionId: simulatedId,
      clientSecret: simulatedClientSecret,
      status: 'requires_payment_method',
      amount,
      currency,
      mode: 'simulated_test_mode',
    };
  }

  async verifyPayment(transactionId) {
    if (this.stripe) {
      try {
        const intent = await this.stripe.paymentIntents.retrieve(transactionId);
        return {
          status: intent.status === 'succeeded' ? 'succeeded' : intent.status,
          amount: intent.amount / 100,
          currency: intent.currency,
          rawResponse: intent,
        };
      } catch (err) {
        logger.error('Stripe retrieval error:', err.message);
        throw err;
      }
    }

    // In simulation mode, test intents always verify successfully upon checkout confirmation
    return {
      status: 'succeeded',
      amount: 100,
      currency: 'usd',
      rawResponse: { simulated: true, transactionId, status: 'succeeded' },
    };
  }

  async constructWebhookEvent(payload, signature) {
    if (this.stripe && this.webhookSecret) {
      return this.stripe.webhooks.constructEvent(payload, signature, this.webhookSecret);
    }

    // Simulation / testing webhook event parser
    const event = typeof payload === 'string' ? JSON.parse(payload) : payload;
    return event;
  }
}

export default StripePaymentProvider;
