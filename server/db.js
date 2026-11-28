// server/db.js — SQLite database module for The Soul Vastra
// Uses CommonJS (require) for better-sqlite3 compatibility in an ESM project.
// Loaded by other CJS server modules; server/index.js (ESM) does not import this directly yet.

import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const require = createRequire(import.meta.url);
const Database = require('better-sqlite3');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure the data directory exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'soul_vastra.db');
const db = new Database(dbPath);

// Performance & safety settings
db.pragma('journal_mode = WAL');   // Write-Ahead Logging for better concurrency
db.pragma('foreign_keys = ON');    // Enforce referential integrity
db.pragma('synchronous = NORMAL'); // Balanced durability/performance

// ============================================================
// SCHEMA — run all CREATE TABLE + INDEX statements once
// ============================================================
db.exec(`

-- ─── Users ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id                 TEXT PRIMARY KEY,
  email              TEXT UNIQUE NOT NULL,
  name               TEXT,
  phone              TEXT,
  marketing_consent  INTEGER DEFAULT 0,
  created_at         TEXT DEFAULT (datetime('now')),
  updated_at         TEXT DEFAULT (datetime('now'))
);

-- ─── OTP Challenges ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS otp_challenges (
  id          TEXT PRIMARY KEY,
  email       TEXT NOT NULL,
  code_hash   TEXT NOT NULL,
  expires_at  TEXT NOT NULL,
  used        INTEGER DEFAULT 0,
  attempts    INTEGER DEFAULT 0,
  created_at  TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_otp_challenges_lookup
  ON otp_challenges (email, used, expires_at);

-- ─── Customer Sessions ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS customer_sessions (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash  TEXT UNIQUE NOT NULL,
  expires_at  TEXT NOT NULL,
  ip          TEXT,
  user_agent  TEXT,
  created_at  TEXT DEFAULT (datetime('now'))
);

-- ─── Addresses ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS addresses (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label       TEXT DEFAULT 'Home',
  full_name   TEXT,
  line1       TEXT,
  line2       TEXT,
  city        TEXT,
  state       TEXT,
  pincode     TEXT,
  country     TEXT DEFAULT 'India',
  is_default  INTEGER DEFAULT 0,
  created_at  TEXT DEFAULT (datetime('now'))
);

-- ─── Categories ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
  id            TEXT PRIMARY KEY,
  slug          TEXT UNIQUE NOT NULL,
  name          TEXT NOT NULL,
  description   TEXT,
  display_order INTEGER DEFAULT 0,
  created_at    TEXT DEFAULT (datetime('now'))
);

-- ─── Products ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id                   TEXT PRIMARY KEY,
  slug                 TEXT UNIQUE NOT NULL,
  name                 TEXT NOT NULL,
  category_id          TEXT REFERENCES categories(id),
  category             TEXT,
  category_name        TEXT,
  price_paise          INTEGER NOT NULL,
  compare_price_paise  INTEGER,
  stock                INTEGER DEFAULT 0,
  status               TEXT DEFAULT 'published',
  is_new               INTEGER DEFAULT 0,
  is_featured          INTEGER DEFAULT 0,
  description          TEXT,
  fabric               TEXT,
  fit                  TEXT,
  weight_gsm           INTEGER,
  care                 TEXT,
  features             TEXT,
  sizes                TEXT,
  colors               TEXT,
  default_color        TEXT,
  tags                 TEXT,
  rating               REAL DEFAULT 5.0,
  reviews_count        INTEGER DEFAULT 0,
  hanger_type          TEXT DEFAULT 'wood',
  graphic_type         TEXT DEFAULT 'samurai',
  front_image          TEXT,
  back_image           TEXT,
  side_image           TEXT,
  detail_images        TEXT,
  image_scale          INTEGER DEFAULT 100,
  image_fit            TEXT DEFAULT 'contain',
  seo_title            TEXT,
  seo_description      TEXT,
  display_order        INTEGER DEFAULT 0,
  created_at           TEXT DEFAULT (datetime('now')),
  updated_at           TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_products_listing
  ON products (status, category, is_featured, display_order);

-- ─── Product Images ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS product_images (
  id          TEXT PRIMARY KEY,
  product_id  TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url         TEXT NOT NULL,
  position    INTEGER DEFAULT 0,
  is_primary  INTEGER DEFAULT 0
);

-- ─── Inventory Movements ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS inventory_movements (
  id              TEXT PRIMARY KEY,
  product_id      TEXT NOT NULL,
  variant_info    TEXT,
  type            TEXT NOT NULL,
  quantity_delta  INTEGER NOT NULL,
  reason          TEXT,
  reference_id    TEXT,
  created_at      TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_product
  ON inventory_movements (product_id, created_at);

-- ─── Carts ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS carts (
  id          TEXT PRIMARY KEY,
  user_id     TEXT REFERENCES users(id) ON DELETE SET NULL,
  session_key TEXT UNIQUE,
  created_at  TEXT DEFAULT (datetime('now')),
  updated_at  TEXT DEFAULT (datetime('now'))
);

-- ─── Cart Items ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cart_items (
  id                    TEXT PRIMARY KEY,
  cart_id               TEXT NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  product_id            TEXT NOT NULL,
  size                  TEXT,
  color                 TEXT,
  quantity              INTEGER DEFAULT 1,
  price_paise_snapshot  INTEGER NOT NULL,
  thumbnail             TEXT,
  added_at              TEXT DEFAULT (datetime('now')),
  UNIQUE(cart_id, product_id, size, color)
);

-- ─── Wishlists ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS wishlists (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id  TEXT NOT NULL,
  created_at  TEXT DEFAULT (datetime('now')),
  UNIQUE(user_id, product_id)
);

-- ─── Coupons ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS coupons (
  id                       TEXT PRIMARY KEY,
  code                     TEXT UNIQUE NOT NULL,
  type                     TEXT NOT NULL,
  value                    INTEGER NOT NULL,
  min_order_paise          INTEGER DEFAULT 0,
  max_discount_paise       INTEGER,
  usage_limit              INTEGER,
  per_user_limit           INTEGER DEFAULT 1,
  used_count               INTEGER DEFAULT 0,
  expires_at               TEXT,
  is_active                INTEGER DEFAULT 1,
  restrict_to_first_order  INTEGER DEFAULT 0,
  created_at               TEXT DEFAULT (datetime('now'))
);

-- ─── Coupon Redemptions ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS coupon_redemptions (
  id              TEXT PRIMARY KEY,
  coupon_id       TEXT NOT NULL REFERENCES coupons(id),
  user_id         TEXT REFERENCES users(id),
  order_id        TEXT,
  discount_paise  INTEGER NOT NULL,
  created_at      TEXT DEFAULT (datetime('now'))
);

-- ─── Orders ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id                        TEXT PRIMARY KEY,
  order_number              TEXT UNIQUE NOT NULL,
  user_id                   TEXT REFERENCES users(id),
  guest_email               TEXT,
  status                    TEXT DEFAULT 'pending_payment',
  payment_status            TEXT DEFAULT 'pending',
  subtotal_paise            INTEGER NOT NULL,
  discount_paise            INTEGER DEFAULT 0,
  coupon_code               TEXT,
  shipping_paise            INTEGER DEFAULT 0,
  tax_paise                 INTEGER DEFAULT 0,
  total_paise               INTEGER NOT NULL,
  shipping_name             TEXT,
  shipping_email            TEXT,
  shipping_phone            TEXT,
  shipping_line1            TEXT,
  shipping_line2            TEXT,
  shipping_city             TEXT,
  shipping_state            TEXT,
  shipping_pincode          TEXT,
  shipping_country          TEXT,
  billing_same_as_shipping  INTEGER DEFAULT 1,
  payment_method            TEXT DEFAULT 'razorpay',
  notes                     TEXT,
  admin_notes               TEXT,
  created_at                TEXT DEFAULT (datetime('now')),
  updated_at                TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_orders_listing
  ON orders (status, user_id, created_at);

-- ─── Order Items ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS order_items (
  id                       TEXT PRIMARY KEY,
  order_id                 TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id               TEXT,
  product_name_snapshot    TEXT NOT NULL,
  product_image_snapshot   TEXT,
  size                     TEXT,
  color                    TEXT,
  sku                      TEXT,
  quantity                 INTEGER NOT NULL,
  unit_price_paise         INTEGER NOT NULL,
  total_price_paise        INTEGER NOT NULL
);

-- ─── Order Status Events ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS order_status_events (
  id          TEXT PRIMARY KEY,
  order_id    TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status   TEXT NOT NULL,
  actor_type  TEXT,
  actor_id    TEXT,
  note        TEXT,
  created_at  TEXT DEFAULT (datetime('now'))
);

-- ─── Payments ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS payments (
  id                   TEXT PRIMARY KEY,
  order_id             TEXT NOT NULL REFERENCES orders(id),
  provider             TEXT DEFAULT 'razorpay',
  provider_order_id    TEXT UNIQUE,
  provider_payment_id  TEXT,
  amount_paise         INTEGER NOT NULL,
  status               TEXT DEFAULT 'created',
  idempotency_key      TEXT UNIQUE,
  raw_payload          TEXT,
  created_at           TEXT DEFAULT (datetime('now')),
  updated_at           TEXT DEFAULT (datetime('now'))
);

-- ─── Refunds ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS refunds (
  id                 TEXT PRIMARY KEY,
  payment_id         TEXT NOT NULL REFERENCES payments(id),
  order_id           TEXT NOT NULL,
  amount_paise       INTEGER NOT NULL,
  status             TEXT DEFAULT 'pending',
  provider_refund_id TEXT,
  reason             TEXT,
  authorized_by      TEXT,
  created_at         TEXT DEFAULT (datetime('now')),
  updated_at         TEXT DEFAULT (datetime('now'))
);

-- ─── Shipments ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS shipments (
  id                 TEXT PRIMARY KEY,
  order_id           TEXT NOT NULL REFERENCES orders(id),
  tracking_number    TEXT,
  carrier            TEXT,
  tracking_url       TEXT,
  status             TEXT DEFAULT 'pending',
  estimated_delivery TEXT,
  created_at         TEXT DEFAULT (datetime('now')),
  updated_at         TEXT DEFAULT (datetime('now'))
);

-- ─── Returns ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS returns (
  id          TEXT PRIMARY KEY,
  order_id    TEXT NOT NULL REFERENCES orders(id),
  reason      TEXT NOT NULL,
  status      TEXT DEFAULT 'requested',
  admin_note  TEXT,
  created_at  TEXT DEFAULT (datetime('now')),
  updated_at  TEXT DEFAULT (datetime('now'))
);

-- ─── Notifications ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id          TEXT PRIMARY KEY,
  user_id     TEXT REFERENCES users(id),
  type        TEXT NOT NULL,
  channel     TEXT DEFAULT 'email',
  recipient   TEXT,
  subject     TEXT,
  body        TEXT,
  status      TEXT DEFAULT 'pending',
  sent_at     TEXT,
  error       TEXT,
  attempts    INTEGER DEFAULT 0,
  created_at  TEXT DEFAULT (datetime('now'))
);

-- ─── Admin Users ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS admin_users (
  id             TEXT PRIMARY KEY,
  username       TEXT UNIQUE NOT NULL,
  email          TEXT UNIQUE NOT NULL,
  name           TEXT,
  role           TEXT DEFAULT 'manager',
  password_hash  TEXT NOT NULL,
  totp_secret    TEXT,
  is_mfa_enabled INTEGER DEFAULT 0,
  is_active      INTEGER DEFAULT 1,
  failed_logins  INTEGER DEFAULT 0,
  locked_until   TEXT,
  created_at     TEXT DEFAULT (datetime('now')),
  last_login     TEXT
);

-- ─── Admin Sessions ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS admin_sessions (
  id          TEXT PRIMARY KEY,
  admin_id    TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  token_hash  TEXT UNIQUE NOT NULL,
  expires_at  TEXT NOT NULL,
  ip          TEXT,
  created_at  TEXT DEFAULT (datetime('now'))
);

-- ─── Audit Logs ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_logs (
  id           TEXT PRIMARY KEY,
  actor_type   TEXT,
  actor_id     TEXT,
  action       TEXT NOT NULL,
  entity_type  TEXT,
  entity_id    TEXT,
  details      TEXT,
  ip           TEXT,
  created_at   TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_audit_logs_lookup
  ON audit_logs (actor_id, entity_type, created_at);

-- ─── Store Settings ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS store_settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT DEFAULT (datetime('now'))
);

-- ─── Content Sections ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS content_sections (
  id         TEXT PRIMARY KEY,
  key        TEXT UNIQUE NOT NULL,
  type       TEXT DEFAULT 'text',
  value      TEXT,
  updated_at TEXT DEFAULT (datetime('now'))
);

-- ─── Reviews ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reviews (
  id              TEXT PRIMARY KEY,
  product_id      TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id         TEXT REFERENCES users(id),
  order_id        TEXT,
  rating          INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
  title           TEXT,
  body            TEXT,
  is_verified     INTEGER DEFAULT 0,
  fit_feedback    TEXT,
  size_purchased  TEXT,
  created_at      TEXT DEFAULT (datetime('now'))
);

`);

console.log(`[db] SQLite database initialized → ${dbPath}`);

// Idempotent column migrations for inventory & per-size blocking controls
const productMigrations = [
  'ALTER TABLE products ADD COLUMN is_out_of_stock INTEGER DEFAULT 0',
  "ALTER TABLE products ADD COLUMN out_of_stock_sizes TEXT DEFAULT '[]'",
  "ALTER TABLE products ADD COLUMN size_stock TEXT DEFAULT '{}'",
];
for (const ddl of productMigrations) {
  try {
    db.exec(ddl);
  } catch {
    // Column already exists
  }
}

export default db;
