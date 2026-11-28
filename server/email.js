// server/email.js — Email service for The Soul Vastra
import { createRequire } from 'module';
import { generateId } from './auth.js';
import db from './db.js';

const require = createRequire(import.meta.url);
const nodemailer = require('nodemailer');
const resendApiKey = process.env.RESEND_API_KEY;

// ─── Transporter ─────────────────────────────────────────────────────────────

function createTransporter() {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    // No SMTP configured — will fall back to console logging in dev
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    tls: { rejectUnauthorized: process.env.NODE_ENV === 'production' }
  });
}

let transporter = null;
try {
  transporter = createTransporter();
} catch (err) {
  console.warn('[email] Could not create transporter:', err.message);
}

export function canSendEmail() {
  return Boolean(resendApiKey || transporter);
}

// ─── Branded HTML Template ───────────────────────────────────────────────────

/**
 * Render a branded HTML email for The Soul Vastra.
 * Dark theme: black bg, crimson #C4151C accent, white text, Cinzel font stack.
 */
export function emailTemplate({ title, preheader = '', body, ctaText, ctaUrl }) {
  const cta =
    ctaText && ctaUrl
      ? `<div style="text-align:center;margin:36px 0;">
           <a href="${ctaUrl}"
              style="background:#C4151C;color:#ffffff;text-decoration:none;
                     padding:14px 36px;border-radius:2px;font-size:14px;
                     letter-spacing:2px;font-weight:700;display:inline-block;
                     text-transform:uppercase;">
             ${ctaText}
           </a>
         </div>`
      : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <title>${title}</title>
  ${preheader ? `<span style="display:none;max-height:0;overflow:hidden;">${preheader}</span>` : ''}
</head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:'Cinzel','Cormorant Garamond',Georgia,serif;color:#e8e8e8;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0a;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#111111;border:1px solid #1e1e1e;">

          <!-- Header -->
          <tr>
            <td style="padding:40px 48px 32px;border-bottom:1px solid #C4151C;text-align:center;">
              <div style="font-size:11px;letter-spacing:6px;color:#C4151C;text-transform:uppercase;margin-bottom:12px;">
                THE SOUL VASTRA
              </div>
              <div style="font-size:22px;letter-spacing:3px;color:#ffffff;text-transform:uppercase;">
                ${title}
              </div>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px 48px;">
              <div style="font-size:15px;line-height:1.8;color:#cccccc;font-family:Georgia,serif;">
                ${body}
              </div>
              ${cta}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:28px 48px;border-top:1px solid #1e1e1e;text-align:center;">
              <div style="font-size:11px;color:#555555;letter-spacing:2px;text-transform:uppercase;">
                THE SOUL VASTRA &mdash; WEAR YOUR LEGACY
              </div>
              <div style="font-size:11px;color:#444444;margin-top:8px;">
                Studio 4, Lower Parel, Maharashtra 400013 &bull; concierge@thesoulvastra.com
              </div>
              <div style="font-size:10px;color:#333333;margin-top:12px;">
                You are receiving this email because you have an account or placed an order with The Soul Vastra.
              </div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ─── Core Send Function ───────────────────────────────────────────────────────

/**
 * Send an email and record delivery status. Verification codes are excluded from the audit body.
 *
 * @param {{ to: string, subject: string, html: string, text?: string, sensitive?: boolean }} opts
 * @returns {Promise<boolean>}
 */
export async function sendEmail({ to, subject, html, text, sensitive = false }) {
  const from = process.env.EMAIL_FROM || process.env.FROM_EMAIL || 'The Soul Vastra <orders@thesoulvastra.com>';
  const replyTo = process.env.EMAIL_REPLY_TO || 'support@thesoulvastra.com';

  // Log to notifications table
  const notifId = generateId();
  try {
    db.prepare(`
      INSERT INTO notifications (id, type, channel, recipient, subject, body, status, created_at)
      VALUES (?, 'transactional', 'email', ?, ?, ?, 'pending', datetime('now'))
    `).run(notifId, to, sensitive ? 'Verification code' : subject, sensitive ? null : html);
  } catch (dbErr) {
    console.warn('[email] Could not log notification:', dbErr.message);
  }

  if (!canSendEmail()) {
    if (process.env.NODE_ENV !== 'production') {
      console.log('\n════════════════════════════════════════');
      console.log('[email:DEV] Email delivery is unconfigured — logging email to console');
      console.log(`  To:      ${to}`);
      console.log(`  Subject: ${subject}`);
      console.log(`  Body preview: ${(text || html).slice(0, 200)}…`);
      console.log('════════════════════════════════════════\n');
      _markNotifSent(notifId);
      return true;
    }
    _markNotifError(notifId, 'Email delivery is unconfigured');
    return false;
  }

  try {
    if (resendApiKey) {
      const result = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendApiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from, reply_to: replyTo, to: [to], subject, html, text }),
        signal: AbortSignal.timeout(10000)
      });
      if (!result.ok) throw new Error(`Resend returned HTTP ${result.status}`);
    } else {
      await transporter.sendMail({ from, replyTo, to, subject, html, text });
    }
    _markNotifSent(notifId);
    return true;
  } catch (err) {
    const reason = sensitive ? 'Verification email delivery failed' : err.message;
    console.error('[email] Send failed:', reason);
    _markNotifError(notifId, reason);
    return false;
  }
}

function _markNotifSent(id) {
  try {
    db.prepare(`UPDATE notifications SET status='sent', sent_at=datetime('now') WHERE id=?`).run(id);
  } catch {}
}

function _markNotifError(id, error) {
  try {
    db.prepare(`UPDATE notifications SET status='failed', error=?, attempts=attempts+1 WHERE id=?`).run(error, id);
  } catch {}
}

// ─── Individual Email Functions ───────────────────────────────────────────────

/**
 * Send a 6-digit OTP email.
 * @param {string} email
 * @param {string} otp
 * @param {string} [name]
 */
export async function sendOTPEmail(email, otp, name) {
  const greeting = name ? `Hi ${name},` : 'Hello,';
  const html = emailTemplate({
    title: 'Your Verification Code',
    preheader: `Your Soul Vastra OTP is ${otp}`,
    body: `
      <p>${greeting}</p>
      <p>Use the code below to verify your identity. This code is valid for <strong>5 minutes</strong> and can only be used once.</p>
      <div style="text-align:center;margin:36px 0;">
        <div style="background:#0a0a0a;border:1px solid #C4151C;display:inline-block;
                    padding:20px 48px;letter-spacing:12px;font-size:36px;
                    font-weight:700;color:#ffffff;font-family:monospace;">
          ${otp}
        </div>
      </div>
      <p style="font-size:13px;color:#888888;">If you did not request this code, you can safely ignore this email.</p>
    `
  });

  return sendEmail({
    to: email,
    subject: `${otp} is your Soul Vastra verification code`,
    html,
    text: `${greeting}\n\nYour Soul Vastra verification code is: ${otp}\n\nThis code expires in 5 minutes.\n\nIf you did not request this, ignore this email.`,
    sensitive: true
  });
}

/**
 * Send a welcome email to a new customer.
 * @param {string} email
 * @param {string} [name]
 */
export async function sendWelcomeEmail(email, name) {
  const greeting = name ? `Welcome, ${name}.` : 'Welcome.';
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

  const html = emailTemplate({
    title: 'Welcome to The Soul Vastra',
    preheader: 'Your account has been created.',
    body: `
      <p>${greeting}</p>
      <p>Your Soul Vastra account is ready. You can now browse our collection, track orders, and manage your wishlist.</p>
      <p>We craft heavyweight streetwear for those who wear their legacy — not just their clothes.</p>
    `,
    ctaText: 'Explore the Collection',
    ctaUrl: frontendUrl
  });

  await sendEmail({
    to: email,
    subject: 'Welcome to The Soul Vastra',
    html,
    text: `${greeting}\n\nYour Soul Vastra account is ready.\n\nExplore the collection: ${frontendUrl}`
  });
}

/**
 * Send an order confirmation email.
 * @param {object} order
 * @param {object} customer  — { email, name }
 */
export async function sendOrderConfirmationEmail(order, customer) {
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const totalRs = (order.total_paise / 100).toFixed(2);

  const html = emailTemplate({
    title: 'Order Confirmed',
    preheader: `Order #${order.order_number} confirmed — ₹${totalRs}`,
    body: `
      <p>Hi ${customer.name || 'there'},</p>
      <p>Your order <strong>#${order.order_number}</strong> has been confirmed and is being prepared.</p>
      <table width="100%" style="border-collapse:collapse;margin:24px 0;">
        <tr style="border-bottom:1px solid #2a2a2a;">
          <td style="padding:8px 0;color:#888888;font-size:13px;">Order Number</td>
          <td style="padding:8px 0;text-align:right;font-weight:700;">#${order.order_number}</td>
        </tr>
        <tr style="border-bottom:1px solid #2a2a2a;">
          <td style="padding:8px 0;color:#888888;font-size:13px;">Total</td>
          <td style="padding:8px 0;text-align:right;font-weight:700;">₹${totalRs}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#888888;font-size:13px;">Payment</td>
          <td style="padding:8px 0;text-align:right;">${order.payment_method || 'Razorpay'}</td>
        </tr>
      </table>
      <p style="font-size:13px;color:#888888;">You will receive a shipping update once your order is dispatched.</p>
    `,
    ctaText: 'View Order',
    ctaUrl: `${frontendUrl}/orders/${order.id}`
  });

  await sendEmail({
    to: customer.email,
    subject: `Order #${order.order_number} confirmed — The Soul Vastra`,
    html
  });
}

/**
 * Send an order status update email.
 * @param {object} order
 * @param {string} newStatus
 * @param {object} customer — { email, name }
 */
export async function sendOrderStatusEmail(order, newStatus, customer) {
  const statusLabels = {
    pending_payment: 'Awaiting Payment',
    confirmed: 'Confirmed',
    processing: 'Processing',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    refunded: 'Refunded'
  };
  const label = statusLabels[newStatus] || newStatus;
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

  const html = emailTemplate({
    title: `Order ${label}`,
    preheader: `Your order #${order.order_number} is now ${label}`,
    body: `
      <p>Hi ${customer.name || 'there'},</p>
      <p>Your order <strong>#${order.order_number}</strong> status has been updated to <strong>${label}</strong>.</p>
      ${newStatus === 'shipped' && order.tracking_number ? `<p>Tracking number: <strong>${order.tracking_number}</strong></p>` : ''}
      <p style="font-size:13px;color:#888888;">If you have any questions, contact us at concierge@thesoulvastra.com</p>
    `,
    ctaText: 'View Order',
    ctaUrl: `${frontendUrl}/orders/${order.id}`
  });

  await sendEmail({
    to: customer.email,
    subject: `Order #${order.order_number} — ${label} | The Soul Vastra`,
    html
  });
}
