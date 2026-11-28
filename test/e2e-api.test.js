// test/e2e-api.test.js — Automated End-to-End API Test Suite for The Soul Vastra
import assert from 'assert';
import crypto from 'crypto';
import http from 'http';
import { spawn } from 'child_process';
import db from '../server/db.js';
import * as auth from '../server/auth.js';

const PORT = 3099;
const testOtpPepper = crypto.randomBytes(32).toString('hex');
const testWebhookSecret = crypto.randomBytes(32).toString('hex');

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(`http://127.0.0.1:${PORT}${path}`, {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    }, res => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = body ? JSON.parse(body) : {};
          resolve({ status: res.statusCode, headers: res.headers, body: parsed });
        } catch {
          resolve({ status: res.statusCode, headers: res.headers, body });
        }
      });
    });

    req.on('error', reject);

    if (options.body) {
      req.write(typeof options.body === 'string' ? options.body : JSON.stringify(options.body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('  THE SOUL VASTRA — COMPREHENSIVE PRODUCTION TEST RUNNER');
  console.log('═══════════════════════════════════════════════════════════════\n');

  // Start test server process
  const server = spawn('node', ['server/index.js'], {
    env: {
      ...process.env,
      PORT: String(PORT),
      NODE_ENV: 'test',
      OTP_PEPPER: testOtpPepper,
      RAZORPAY_KEY_ID: '',
      RAZORPAY_KEY_SECRET: '',
      RAZORPAY_WEBHOOK_SECRET: testWebhookSecret,
      RESEND_API_KEY: '',
      SMTP_HOST: ''
    }
  });

  server.stderr.on('data', d => console.error('[Server Err]:', d.toString()));

  // Wait for server to bind
  await new Promise(r => setTimeout(r, 2000));

  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`  ✓ ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ✗ ${name}`);
      console.error('    Error:', err.message);
      failed++;
    }
  }

  try {
    // 1. Health check
    await test('GET /api/health returns 200 and production metadata', async () => {
      const res = await request('/api/health');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.brand, 'THE SOUL VASTRA');
      assert.strictEqual(res.body.database, 'sqlite-wal');
    });

    // 2. Products from SQLite
    await test('GET /api/products returns verified articles from SQLite', async () => {
      const res = await request('/api/products');
      assert.strictEqual(res.status, 200);
      assert.ok(Array.isArray(res.body));
      assert.ok(res.body.length >= 5);
      const first = res.body[0];
      assert.ok(first.id);
      assert.ok(first.name);
      assert.ok(typeof first.price === 'number');
      assert.ok(first.price > 0);
    });

    // 3. Passwordless OTP Request
    const testEmail = `tester_${Date.now()}@thesoulvastra.com`;
    await test('POST /api/auth/otp/send issues one-time code and stores challenge', async () => {
      const res = await request('/api/auth/otp/send', {
        method: 'POST',
        body: { email: testEmail }
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);

      // Verify challenge exists in SQLite
      const challenge = db.prepare('SELECT * FROM otp_challenges WHERE email = ? AND used = 0').get(testEmail);
      assert.ok(challenge, 'Challenge record must exist in SQLite database');
      assert.ok(challenge.code_hash, 'Code hash must be non-empty');
      const notification = db.prepare('SELECT subject, body FROM notifications WHERE recipient = ?').get(testEmail);
      assert.deepStrictEqual(notification, { subject: 'Verification code', body: null });
    });

    // 4. Rate-limit / Cooldown check
    await test('POST /api/auth/otp/send enforces 45-second cooldown', async () => {
      const res = await request('/api/auth/otp/send', {
        method: 'POST',
        body: { email: testEmail }
      });
      assert.strictEqual(res.status, 429);
      assert.ok(res.body.error.includes('wait'));
    });

    // 5. OTP Verification with invalid code
    await test('POST /api/auth/otp/verify rejects invalid 6-digit code', async () => {
      const res = await request('/api/auth/otp/verify', {
        method: 'POST',
        body: { email: testEmail, code: '000000' }
      });
      assert.strictEqual(res.status, 400);
      assert.ok(res.body.error.includes('Invalid'));
    });

    // 6. Direct OTP Challenge verification & Auto Account Creation
    let customerToken = null;
    await test('POST /api/auth/otp/verify verifies correct OTP & auto-creates customer account', async () => {
      // Create a known OTP challenge directly
      const knownEmail = `customer_${Date.now()}@thesoulvastra.com`;
      const knownCode = '123456';
      const codeHash = await auth.hashOTP(knownCode, testOtpPepper);
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

      db.prepare(`
        INSERT INTO otp_challenges (id, email, code_hash, expires_at, used, attempts)
        VALUES (?, ?, ?, ?, 0, 0)
      `).run(auth.generateId(), knownEmail, codeHash, expiresAt);

      const res = await request('/api/auth/otp/verify', {
        method: 'POST',
        body: { email: knownEmail, code: knownCode }
      });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.isNewUser, true);
      assert.ok(res.body.token);
      customerToken = res.body.token;

      // Verify user created in SQLite users table
      const user = db.prepare('SELECT * FROM users WHERE email = ?').get(knownEmail);
      assert.ok(user, 'User must be automatically created in database');
      assert.strictEqual(user.email, knownEmail);
    });

    // 7. Customer Profile via JWT
    await test('GET /api/auth/me returns authenticated customer profile', async () => {
      const res = await request('/api/auth/me', {
        headers: { Authorization: `Bearer ${customerToken}` }
      });
      assert.strictEqual(res.status, 200);
      assert.ok(res.body.id);
      assert.ok(res.body.email);
    });

    // 8. Server-Side Price Authority & Order Creation
    let createdOrderNumber = null;
    let initialProductStock = 0;
    // Ensure product with ample stock is selected for the test
    db.prepare('UPDATE products SET stock = 25 WHERE stock < 5').run();
    const testArticle = db.prepare("SELECT * FROM products WHERE status = 'published' AND stock >= 5 LIMIT 1").get();
    initialProductStock = testArticle.stock;

    await test('POST /api/orders calculates prices server-side and decrements stock in SQLite transaction', async () => {
      const res = await request('/api/orders', {
        method: 'POST',
        headers: { Authorization: `Bearer ${customerToken}` },
        body: {
          items: [
            {
              productId: testArticle.id,
              quantity: 2,
              price: 1 // Intentionally tampered client price: server must ignore and use DB price!
            }
          ],
          customer: {
            fullName: 'Test Automation Customer',
            email: 'automation@thesoulvastra.com',
            phone: '9820011223',
            address: 'Studio 1, Heritage Mill Compound',
            city: 'Mumbai',
            state: 'Maharashtra',
            pincode: '400013'
          },
          paymentMethod: 'cod'
        }
      });

      assert.strictEqual(res.status, 201);
      assert.ok(res.body.orderNumber);
      createdOrderNumber = res.body.orderNumber;

      // Verify server price authority: total must equal 2 * db price, NOT 2 * 1
      const expectedTotal = Math.round(testArticle.price_paise / 100) * 2;
      assert.strictEqual(res.body.total, expectedTotal, 'Total must be computed from server database, not client');

      // Verify stock decremented in SQLite
      const updatedProduct = db.prepare('SELECT stock FROM products WHERE id = ?').get(testArticle.id);
      assert.strictEqual(updatedProduct.stock, initialProductStock - 2, 'Stock must decrement by purchased quantity');

      // Verify inventory movement audit logged
      const movement = db.prepare('SELECT * FROM inventory_movements WHERE reference_id = ?').get(createdOrderNumber);
      assert.ok(movement, 'Inventory movement audit entry must be recorded');
      assert.strictEqual(movement.quantity_delta, -2);
    });

    // 9. Public Order Tracking
    await test('GET /api/orders/track/:orderNumber returns verified timeline', async () => {
      const res = await request(`/api/orders/track/${createdOrderNumber}`);
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.orderNumber, createdOrderNumber);
      assert.ok(Array.isArray(res.body.timeline));
      assert.ok(res.body.timeline.length >= 1);
    });

    // 10. Admin Authentication & RBAC
    let adminToken = null;
    await test('POST /api/admin/login validates owner credentials & issues admin JWT', async () => {
      assert.ok(process.env.ADMIN_TEST_PASSWORD, 'Set ADMIN_TEST_PASSWORD for the local admin test account.');
      const res = await request('/api/admin/login', {
        method: 'POST',
        body: { username: 'admin', password: process.env.ADMIN_TEST_PASSWORD }
      });
      assert.strictEqual(res.status, 200);
      assert.ok(res.body.token);
      assert.strictEqual(res.body.user.role, 'super_admin');
      adminToken = res.body.token;
    });

    // 11. Admin Orders Analytics
    await test('GET /api/orders/analytics computes real revenue from database', async () => {
      const res = await request('/api/orders/analytics', {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert.strictEqual(res.status, 200);
      assert.ok(typeof res.body.totalRevenue === 'number');
      assert.ok(res.body.totalRevenue > 0);
      assert.ok(typeof res.body.totalOrders === 'number');
      assert.ok(res.body.totalOrders >= 1);
    });

    // 12. Pincode & Delivery Estimator
    await test('POST /api/pincode/check validates 6-digit Indian pincode & delivery window', async () => {
      const res = await request('/api/pincode/check', {
        method: 'POST',
        body: { pincode: '400001' }
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.serviceable, true);
      assert.strictEqual(res.body.state, 'Maharashtra');
      assert.strictEqual(res.body.codAvailable, true);
      assert.ok(res.body.deliveryDateRange);
    });

    // 13. Product Reviews Retrieval
    await test('GET /api/products/TSV-001/reviews returns verified customer feedback', async () => {
      const res = await request('/api/products/TSV-001/reviews');
      assert.strictEqual(res.status, 200);
      assert.ok(Array.isArray(res.body));
      assert.ok(res.body.length >= 1);
      const firstReview = res.body[0];
      assert.ok(firstReview.rating >= 1 && firstReview.rating <= 5);
      assert.ok(firstReview.comment);
      assert.strictEqual(firstReview.verified, true);
    });

    // 14. Customer Wishlist Toggle
    await test('POST /api/wishlist/toggle saves and unsaves items for customer', async () => {
      const res = await request('/api/wishlist/toggle', {
        method: 'POST',
        headers: { Authorization: `Bearer ${customerToken}` },
        body: { productId: 'TSV-001' }
      });
      assert.strictEqual(res.status, 200);
      assert.ok(res.body.inWishlist !== undefined);
    });

    // 15. Razorpay Webhook Handler
    await test('POST /api/webhooks/razorpay verifies the signature on the original body', async () => {
      const body = JSON.stringify({
        event: 'payment.captured',
        payload: {
          payment: { entity: { id: 'pay_test_123', order_id: 'order_test_456' } }
        }
      }, null, 2);
      const signature = crypto.createHmac('sha256', testWebhookSecret).update(body).digest('hex');
      const path = '/api/webhooks/razorpay';

      const unsigned = await request(path, { method: 'POST', body });
      assert.strictEqual(unsigned.status, 400);

      const malformed = await request(path, {
        method: 'POST',
        headers: { 'X-Razorpay-Signature': 'invalid' },
        body
      });
      assert.strictEqual(malformed.status, 400);

      const signedRequest = {
        method: 'POST',
        headers: { 'X-Razorpay-Signature': signature },
        body
      };
      const tampered = await request(path, {
        ...signedRequest,
        body: JSON.stringify(JSON.parse(body))
      });
      assert.strictEqual(tampered.status, 400);

      const res = await request(path, signedRequest);
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.status, 'ok');
    });

    // 16. Admin Coupons Management
    await test('GET /api/admin/coupons returns managed promotion codes', async () => {
      const res = await request('/api/admin/coupons', {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert.strictEqual(res.status, 200);
      assert.ok(Array.isArray(res.body));
    });

    // 17. Admin Customers CRM
    await test('GET /api/admin/customers returns user directory with spend analytics', async () => {
      const res = await request('/api/admin/customers', {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert.strictEqual(res.status, 200);
      assert.ok(Array.isArray(res.body));
      assert.ok(res.body.length >= 1);
    });

    // 18. Admin Reviews Moderation
    await test('GET /api/admin/reviews returns customer feedback queue', async () => {
      const res = await request('/api/admin/reviews', {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert.strictEqual(res.status, 200);
      assert.ok(Array.isArray(res.body));
    });

    // 19. Admin Image Library Endpoint
    await test('GET /api/images returns uploaded studio photography list', async () => {
      const res = await request('/api/images', {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert.strictEqual(res.status, 200);
      assert.ok(Array.isArray(res.body));
    });

    // 20. Per-Size Out-of-Stock Blocking & Server Order Rejection
    await test('PUT /api/products/:id blocks specific size and POST /api/orders rejects blocked size', async () => {
      const upd = await request(`/api/products/${testArticle.id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { outOfStockSizes: ['M'] }
      });
      assert.strictEqual(upd.status, 200);
      assert.ok(upd.body.outOfStockSizes.includes('M'));

      const blockedOrder = await request('/api/orders', {
        method: 'POST',
        body: {
          items: [{ productId: testArticle.id, size: 'M', quantity: 1 }],
          customer: {
            fullName: 'Size Block Test',
            email: 'block@thesoulvastra.com',
            phone: '9820011223',
            address: '101 Mill St',
            city: 'Mumbai',
            state: 'Maharashtra',
            pincode: '400013'
          },
          paymentMethod: 'cod'
        }
      });
      assert.strictEqual(blockedOrder.status, 400);

      // Restore clean size availability
      const restore = await request(`/api/products/${testArticle.id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { outOfStockSizes: [] }
      });
      assert.strictEqual(restore.status, 200);
      assert.strictEqual(restore.body.outOfStockSizes.length, 0);
    });

    // 21. Whole-Product Out-of-Stock Toggle & Recovery
    await test('PUT /api/products/:id toggles master isOutOfStock and blocks order checkout', async () => {
      const markOos = await request(`/api/products/${testArticle.id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { isOutOfStock: true }
      });
      assert.strictEqual(markOos.status, 200);
      assert.strictEqual(markOos.body.isOutOfStock, true);

      const oosOrder = await request('/api/orders', {
        method: 'POST',
        body: {
          items: [{ productId: testArticle.id, size: 'L', quantity: 1 }],
          customer: {
            fullName: 'OOS Test',
            email: 'oos@thesoulvastra.com',
            phone: '9820011223',
            address: '101 Mill St',
            city: 'Mumbai',
            state: 'Maharashtra',
            pincode: '400013'
          },
          paymentMethod: 'cod'
        }
      });
      assert.strictEqual(oosOrder.status, 400);

      const restoreOos = await request(`/api/products/${testArticle.id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: { isOutOfStock: false }
      });
      assert.strictEqual(restoreOos.status, 200);
      assert.strictEqual(restoreOos.body.isOutOfStock, false);
    });

  } finally {
    server.kill();
  }

  console.log('\n═══════════════════════════════════════════════════════════════');
  console.log(`  TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('═══════════════════════════════════════════════════════════════\n');

  if (failed > 0) process.exit(1);
}

runTests().catch(err => {
  console.error('Test suite failed:', err);
  process.exit(1);
});

