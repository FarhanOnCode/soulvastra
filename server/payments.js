// server/payments.js — Razorpay Payment Gateway integration for The Soul Vastra
import Razorpay from 'razorpay';
import crypto from 'crypto';

const keyId = process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;
const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
const hasGatewayCredentials = Boolean(keyId && keySecret);
const simulatePayments = !hasGatewayCredentials && process.env.NODE_ENV !== 'production';

let razorpayInstance = null;
if (hasGatewayCredentials) {
  try {
    razorpayInstance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret
    });
    console.log('[payments] Razorpay client initialized.');
  } catch (err) {
    console.warn('[payments] Failed to initialize live Razorpay instance:', err.message);
  }
} else if (simulatePayments) {
  console.log('[payments] Razorpay checkout is simulated in this environment.');
}

function verifyHmac(body, signature, secret) {
  if (!secret || typeof signature !== 'string' || !/^[a-f0-9]{64}$/i.test(signature)) return false;

  const expected = crypto.createHmac('sha256', secret).update(body).digest();
  return crypto.timingSafeEqual(expected, Buffer.from(signature, 'hex'));
}

export const payments = {
  isConfigured() {
    return Boolean(razorpayInstance);
  },

  isCheckoutAvailable() {
    return Boolean(razorpayInstance) || simulatePayments;
  },

  getKeyId() {
    return razorpayInstance ? keyId : '';
  },

  /**
   * Create an order on Razorpay server-side.
   * @param {string} receiptId Internal order identifier
   * @param {number} amountPaise Integer amount in paise (1 INR = 100 paise)
   * @param {string} currency ISO currency code, default 'INR'
   */
  async createOrder(receiptId, amountPaise, currency = 'INR') {
    if (razorpayInstance) {
      const options = {
        amount: Math.round(amountPaise),
        currency,
        receipt: receiptId,
        payment_capture: 1
      };
      return await razorpayInstance.orders.create(options);
    }

    if (!simulatePayments) throw new Error('Razorpay checkout is unavailable.');

    // Simulated checkout for development and tests.
    const mockOrderId = `order_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    return {
      id: mockOrderId,
      entity: 'order',
      amount: Math.round(amountPaise),
      amount_paid: 0,
      amount_due: Math.round(amountPaise),
      currency,
      receipt: receiptId,
      status: 'created',
      attempts: 0,
      notes: { simulated: true },
      created_at: Math.floor(Date.now() / 1000)
    };
  },

  /**
   * Verify signature returned by frontend checkout handler
   */
  verifySignature(razorpayOrderId, razorpayPaymentId, signature) {
    if (typeof razorpayOrderId !== 'string' || !razorpayOrderId ||
        typeof razorpayPaymentId !== 'string' || !razorpayPaymentId) return false;

    if (simulatePayments) {
      return typeof signature === 'string' && signature.startsWith('simulated_');
    }

    return Boolean(razorpayInstance) && verifyHmac(`${razorpayOrderId}|${razorpayPaymentId}`, signature, keySecret);
  },

  /**
   * Verify Razorpay Webhook signature
   */
  verifyWebhook(rawBody, signature) {
    return Buffer.isBuffer(rawBody) && verifyHmac(rawBody, signature, webhookSecret);
  }
};

