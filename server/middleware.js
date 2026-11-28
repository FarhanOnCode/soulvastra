// server/middleware.js — Middleware stack for The Soul Vastra
import { createRequire } from 'module';
import { verifyCustomerToken, verifyAdminToken, generateId } from './auth.js';
import db from './db.js';

const require = createRequire(import.meta.url);
const rateLimit = require('express-rate-limit');
const { z } = require('zod');

// ─── Customer Authentication ──────────────────────────────────────────────────

/**
 * Authenticates a customer. Reads Bearer token from Authorization header OR
 * the `tsv_customer_session` cookie. Attaches `req.customer` on success.
 */
export function customerAuth(req, res, next) {
  let token = null;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7);
  } else if (req.cookies && req.cookies.tsv_customer_session) {
    token = req.cookies.tsv_customer_session;
  }

  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  const payload = verifyCustomerToken(token);
  if (!payload || !payload.sub) {
    return res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
  }

  // Attach minimal customer info
  try {
    const user = db.prepare('SELECT id, email, name FROM users WHERE id = ?').get(payload.sub);
    if (!user) {
      return res.status(401).json({ error: 'Account not found.' });
    }
    req.customer = { id: user.id, email: user.email, name: user.name };
    next();
  } catch (err) {
    console.error('[customerAuth] DB error:', err.message);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}

// ─── Admin Authentication ─────────────────────────────────────────────────────

/**
 * Authenticates an admin. Reads Bearer token from Authorization header.
 * Attaches `req.admin` on success.
 */
export function adminAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Admin authentication required.' });
  }

  const token = authHeader.slice(7);
  const payload = verifyAdminToken(token);
  if (!payload || !payload.sub) {
    return res.status(401).json({ error: 'Invalid or expired admin session.' });
  }

  try {
    const admin = db
      .prepare('SELECT id, username, role, is_active FROM admin_users WHERE id = ?')
      .get(payload.sub);

    if (!admin || !admin.is_active) {
      return res.status(401).json({ error: 'Admin account not found or deactivated.' });
    }

    req.admin = { id: admin.id, username: admin.username, role: admin.role };
    next();
  } catch (err) {
    console.error('[adminAuth] DB error:', err.message);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}

// ─── Role Guard ───────────────────────────────────────────────────────────────

/**
 * Returns middleware that restricts access to specific admin roles.
 * Must be used after `adminAuth`.
 *
 * @param {...string} roles  e.g. requireRole('super_admin', 'manager')
 */
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({ error: 'Admin authentication required.' });
    }
    if (!roles.includes(req.admin.role)) {
      return res.status(403).json({
        error: `Access denied. Required role: ${roles.join(' or ')}.`
      });
    }
    next();
  };
}

// ─── Rate Limiter Factory ─────────────────────────────────────────────────────

/**
 * Create an express-rate-limit instance.
 * @param {number} windowMs
 * @param {number} max
 * @param {string} [message]
 */
export function rateLimiter(windowMs, max, message = 'Too many requests. Please try again later.') {
  return rateLimit({
    windowMs,
    max,
    message: { error: message },
    standardHeaders: true,
    legacyHeaders: false
  });
}

// Pre-configured limiters
/** 5 OTP send attempts per 15 minutes per IP */
export const otpSendLimiter = rateLimiter(
  15 * 60 * 1000,
  5,
  'Too many OTP requests. Please wait 15 minutes before trying again.'
);

/** 10 OTP verify attempts per 15 minutes per IP */
export const otpVerifyLimiter = rateLimiter(
  15 * 60 * 1000,
  10,
  'Too many verification attempts. Please wait 15 minutes.'
);

/** 10 Admin login attempts per 15 minutes per IP */
export const adminLoginLimiter = rateLimiter(
  15 * 60 * 1000,
  10,
  'Too many admin login attempts. Please wait 15 minutes.'
);

/**
 * Manual audit log entry writer
 */
export function writeAuditLog(req, { action, entityType, entityId, details }) {
  try {
    const actorType = req?.admin ? 'admin' : req?.customer ? 'customer' : 'system';
    const actorId = req?.admin?.id || req?.customer?.id || null;
    db.prepare(`
      INSERT INTO audit_logs (id, actor_type, actor_id, action, entity_type, entity_id, details, ip, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    `).run(
      generateId(),
      actorType,
      actorId,
      action,
      entityType || null,
      entityId || null,
      details ? JSON.stringify(details) : null,
      req?.ip || null
    );
  } catch (err) {
    console.warn('[writeAuditLog] Failed to record audit log:', err.message);
  }
}

// ─── Zod Validation ───────────────────────────────────────────────────────────

/**
 * Middleware that validates `req.body` against a Zod schema.
 * Returns 422 with validation errors if invalid.
 *
 * @param {import('zod').ZodTypeAny} schema
 */
export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(422).json({
        error: 'Validation failed.',
        issues: result.error.issues.map(i => ({
          field: i.path.join('.'),
          message: i.message
        }))
      });
    }
    req.body = result.data; // Replace with parsed/coerced values
    next();
  };
}

// ─── Audit Log Middleware ─────────────────────────────────────────────────────

/**
 * Returns a middleware that logs an audit entry AFTER the route handler responds.
 * Captures actor from req.admin or req.customer.
 *
 * @param {string} action       e.g. 'product.create'
 * @param {string} [entityType] e.g. 'product'
 */
export function auditLog(action, entityType) {
  return (req, res, next) => {
    // Monkey-patch res.json to capture entity_id from response
    const originalJson = res.json.bind(res);
    res.json = function (body) {
      // Write audit log entry
      try {
        const actorType = req.admin ? 'admin' : req.customer ? 'customer' : 'system';
        const actorId = req.admin?.id || req.customer?.id || null;
        const entityId =
          (body && typeof body === 'object' ? body.id : null) ||
          req.params?.id ||
          null;

        db.prepare(`
          INSERT INTO audit_logs (id, actor_type, actor_id, action, entity_type, entity_id, details, ip, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
        `).run(
          generateId(),
          actorType,
          actorId,
          action,
          entityType || null,
          entityId,
          JSON.stringify({ method: req.method, path: req.path, status: res.statusCode }),
          req.ip || null
        );
      } catch (err) {
        console.warn('[auditLog] Failed to write audit entry:', err.message);
      }

      return originalJson(body);
    };

    next();
  };
}
