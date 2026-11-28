// server/auth.js — Authentication utilities for The Soul Vastra
import { createRequire } from 'module';
import crypto from 'crypto';

const require = createRequire(import.meta.url);
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const BCRYPT_ROUNDS = 12;

// ─── Password Hashing ────────────────────────────────────────────────────────

/**
 * Hash a plain-text password with bcrypt (rounds=12).
 * @param {string} password
 * @returns {Promise<string>} bcrypt hash
 */
export async function hashPassword(password) {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

/**
 * Verify a plain-text password against a bcrypt hash.
 * @param {string} password
 * @param {string} hash
 * @returns {Promise<boolean>}
 */
export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

// ─── OTP ─────────────────────────────────────────────────────────────────────

/**
 * Generate a cryptographically-secure 6-digit OTP string.
 * @returns {string} e.g. "042817"
 */
export function generateOTP() {
  const otp = crypto.randomInt(0, 1_000_000);
  return otp.toString().padStart(6, '0');
}

/**
 * Hash an OTP combined with a pepper for extra security.
 * @param {string} otp
 * @param {string} pepper  — OTP_PEPPER env var
 * @returns {Promise<string>} bcrypt hash
 */
export async function hashOTP(otp, pepper) {
  const peppered = `${otp}:${pepper}`;
  return bcrypt.hash(peppered, BCRYPT_ROUNDS);
}

/**
 * Verify an OTP + pepper against a stored hash.
 * @param {string} otp
 * @param {string} hash
 * @param {string} pepper
 * @returns {Promise<boolean>}
 */
export async function verifyOTP(otp, hash, pepper) {
  const peppered = `${otp}:${pepper}`;
  return bcrypt.compare(peppered, hash);
}

// Ephemeral per-process secrets ensure zero hardcoded static fallback keys in source control.
const EPHEMERAL_CUSTOMER_SECRET = crypto.randomBytes(32).toString('hex');
const EPHEMERAL_ADMIN_SECRET = crypto.randomBytes(32).toString('hex');

function getCustomerJwtSecret() {
  if (process.env.CUSTOMER_JWT_SECRET) return process.env.CUSTOMER_JWT_SECRET;
  if (process.env.NODE_ENV === 'production') {
    console.warn('[auth] WARNING: CUSTOMER_JWT_SECRET env var not set; using ephemeral per-boot secret.');
  }
  return EPHEMERAL_CUSTOMER_SECRET;
}

function getAdminJwtSecret() {
  if (process.env.ADMIN_JWT_SECRET) return process.env.ADMIN_JWT_SECRET;
  if (process.env.NODE_ENV === 'production') {
    console.warn('[auth] WARNING: ADMIN_JWT_SECRET env var not set; using ephemeral per-boot secret.');
  }
  return EPHEMERAL_ADMIN_SECRET;
}

// ─── JWT — Customer ───────────────────────────────────────────────────────────

/**
 * Generate a customer JWT (30-day expiry).
 * @param {string} userId
 * @returns {string}
 */
export function generateCustomerToken(userId) {
  return jwt.sign({ sub: userId, type: 'customer' }, getCustomerJwtSecret(), { expiresIn: '30d' });
}

/**
 * Verify a customer JWT. Returns decoded payload or null.
 * @param {string} token
 * @returns {object|null}
 */
export function verifyCustomerToken(token) {
  try {
    return jwt.verify(token, getCustomerJwtSecret());
  } catch {
    return null;
  }
}

// ─── JWT — Admin ──────────────────────────────────────────────────────────────

/**
 * Generate an admin JWT (8-hour expiry).
 * @param {string} adminId
 * @returns {string}
 */
export function generateAdminToken(adminId) {
  return jwt.sign({ sub: adminId, type: 'admin' }, getAdminJwtSecret(), { expiresIn: '8h' });
}

/**
 * Verify an admin JWT. Returns decoded payload or null.
 * @param {string} token
 * @returns {object|null}
 */
export function verifyAdminToken(token) {
  try {
    return jwt.verify(token, getAdminJwtSecret());
  } catch {
    return null;
  }
}

// ─── ID Generation ────────────────────────────────────────────────────────────

/**
 * Generate a UUID v4.
 * @returns {string}
 */
export function generateId() {
  return uuidv4();
}
