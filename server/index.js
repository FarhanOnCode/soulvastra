// server/index.js — Complete Production Backend API for The Soul Vastra
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import multer from 'multer';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import db from './db.js';
import * as auth from './auth.js';
import * as middleware from './middleware.js';
import * as emailService from './email.js';
import { payments } from './payments.js';
import { runMigration } from './migrate.js';
import { legacyAdminPath, storageDir, uploadsDir } from './storage.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const otpPepper = process.env.OTP_PEPPER || crypto.randomBytes(32).toString('hex');

if (!process.env.OTP_PEPPER && process.env.NODE_ENV === 'production') {
  console.warn('[auth] OTP_PEPPER is not set; pending OTP challenges will not survive a server restart.');
}

// Auto-seed fresh container databases (e.g. Railway / Docker cold deploy) when empty
try {
  const prodCount = db.prepare('SELECT COUNT(*) AS cnt FROM products').get();
  const catCount = db.prepare('SELECT COUNT(*) AS cnt FROM categories').get();
  if (!prodCount?.cnt || !catCount?.cnt) {
    runMigration({ silent: true });
    console.log('[db] Cold database auto-seeded from bundled catalog data.');
  }
} catch (seedErr) {
  console.warn('[db] Startup auto-seed skipped:', seedErr.message);
}

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Security & Core Middlewares ─────────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: false, // Allow local dev Vite inline scripts/styles
  crossOriginEmbedderPolicy: false
}));

app.use(cors({
  origin: true, // Allow requesting origins in dev
  credentials: true
}));

app.use(cookieParser());
app.use('/api/webhooks/razorpay', express.json({
  limit: '20mb',
  verify(req, _res, buffer) {
    req.rawBody = buffer;
  }
}));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// ─── Static Uploads Directory ────────────────────────────────────────────────
const publicUploadsDir = path.join(rootDir, 'public', 'uploads');
const uploadDestination = storageDir ? uploadsDir : publicUploadsDir;

if (!fs.existsSync(publicUploadsDir)) fs.mkdirSync(publicUploadsDir, { recursive: true });
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

app.use('/uploads', express.static(publicUploadsDir));
app.use('/uploads', express.static(uploadsDir));

// ─── Multer Photo Uploader ───────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDestination),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const cleanName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    const uniqueSuffix = `${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    cb(null, `tsv_${cleanName}_${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowed.includes(file.mimetype.toLowerCase())) {
    cb(null, true);
  } else {
    cb(new Error('Invalid image format. Supported formats: JPG, JPEG, PNG, WEBP.'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 15 * 1024 * 1024 } // 15MB limit
});

// Helper for parsing JSON safely from SQLite text columns
const safeParseJson = (str, fallback) => {
  if (!str) return fallback;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
};

// Formats product row from database to frontend Product model
const formatProductRow = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    category: row.category,
    categoryName: row.category_name,
    price: Math.round(row.price_paise / 100),
    compareAtPrice: row.compare_price_paise ? Math.round(row.compare_price_paise / 100) : undefined,
    stock: row.stock,
    isOutOfStock: Boolean(row.is_out_of_stock),
    outOfStockSizes: safeParseJson(row.out_of_stock_sizes, []),
    sizeStock: safeParseJson(row.size_stock, {}),
    isNew: Boolean(row.is_new),
    isFeatured: Boolean(row.is_featured),
    isPublished: row.status === 'published',
    status: row.status,
    description: row.description || '',
    fabric: row.fabric || '',
    fit: row.fit || '',
    weightGsm: row.weight_gsm || 280,
    care: safeParseJson(row.care, []),
    features: safeParseJson(row.features, []),
    sizes: safeParseJson(row.sizes, ['S', 'M', 'L', 'XL', 'XXL']),
    colors: safeParseJson(row.colors, [{ name: 'Vintage Black', hex: '#1C1C1E', tagLabel: 'BLACK' }]),
    defaultColor: row.default_color || 'Vintage Black',
    tags: safeParseJson(row.tags, []),
    rating: row.rating || 5.0,
    reviewsCount: row.reviews_count || 1,
    hangerType: row.hanger_type || 'wood',
    graphicType: row.graphic_type || 'samurai',
    frontImage: row.front_image || undefined,
    backImage: row.back_image || undefined,
    sideImage: row.side_image || undefined,
    detailImages: safeParseJson(row.detail_images, []),
    imageScale: row.image_scale || 100,
    imageFit: row.image_fit || 'contain',
    orderIndex: row.display_order || 0
  };
};

// Formats order row with joined items and shipment tracking for Admin & Customer views
const formatOrderRow = (ord) => {
  if (!ord) return null;
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(ord.id);
  const shipment = db.prepare('SELECT * FROM shipments WHERE order_id = ? ORDER BY created_at DESC LIMIT 1').get(ord.id);
  return {
    id: ord.id,
    orderNumber: ord.order_number,
    trackingNumber: shipment?.tracking_number || '',
    createdAt: ord.created_at,
    subtotal: Math.round(ord.subtotal_paise / 100),
    discount: Math.round(ord.discount_paise / 100),
    shipping: Math.round(ord.shipping_paise / 100),
    tax: Math.round(ord.tax_paise / 100),
    total: Math.round(ord.total_paise / 100),
    customer: {
      fullName: ord.shipping_name,
      email: ord.shipping_email,
      phone: ord.shipping_phone,
      address: ord.shipping_line1,
      apartment: ord.shipping_line2,
      city: ord.shipping_city,
      state: ord.shipping_state,
      pincode: ord.shipping_pincode
    },
    paymentMethod: ord.payment_method,
    paymentStatus: ord.payment_status,
    orderStatus: ord.status,
    notes: ord.notes,
    items: items.map(it => ({
      id: it.id,
      title: it.product_name_snapshot,
      size: it.size,
      color: it.color,
      quantity: it.quantity,
      price: Math.round(it.unit_price_paise / 100),
      thumbnail: it.product_image_snapshot,
      product: { id: it.product_id, name: it.product_name_snapshot, price: Math.round(it.unit_price_paise / 100) }
    }))
  };
};

const logAdminAudit = (admin, action, entityType, entityId, details, req) => {
  try {
    db.prepare(`
      INSERT INTO audit_logs (id, actor_type, actor_id, action, entity_type, entity_id, details, ip)
      VALUES (?, 'admin', ?, ?, ?, ?, ?, ?)
    `).run(auth.generateId(), admin?.id || null, action, entityType, entityId, JSON.stringify(details || {}), req?.ip || null);
  } catch {}
};

// ============================================================================
// SYSTEM & HEALTH ROUTES
// ============================================================================
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    brand: 'THE SOUL VASTRA',
    version: '2.0.0-production',
    database: 'sqlite-wal',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/config/public', (req, res) => {
  res.json({
    razorpayKeyId: payments.getKeyId(),
    isRazorpayLive: payments.isConfigured(),
    currency: 'INR'
  });
});

// ============================================================================
// STOREFRONT PRODUCTS & CATEGORIES
// ============================================================================

// Get Products
app.get('/api/products', (req, res) => {
  const showAll = req.query.all === 'true';
  const category = req.query.category;
  const search = req.query.q;

  let query = 'SELECT * FROM products WHERE 1=1';
  const params = [];

  if (!showAll) {
    query += " AND status = 'published'";
  }

  if (category && category !== 'all') {
    query += ' AND category = ?';
    params.push(category);
  }

  if (search) {
    query += ' AND (name LIKE ? OR description LIKE ? OR tags LIKE ?)';
    const term = `%${search}%`;
    params.push(term, term, term);
  }

  query += ' ORDER BY display_order ASC, created_at DESC';

  const rows = db.prepare(query).all(...params);
  res.json(rows.map(formatProductRow));
});

// Get Single Product by ID or Slug
app.get('/api/products/:idOrSlug', (req, res) => {
  const { idOrSlug } = req.params;
  const row = db.prepare('SELECT * FROM products WHERE id = ? OR slug = ?').get(idOrSlug, idOrSlug);
  if (!row) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(formatProductRow(row));
});

// Categories list
app.get('/api/categories', (req, res) => {
  const rows = db.prepare('SELECT * FROM categories ORDER BY display_order ASC').all();
  res.json(rows.map(r => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    description: r.description,
    displayOrder: r.display_order
  })));
});

// Catalog Settings
app.get('/api/catalog-settings', (req, res) => {
  const rows = db.prepare("SELECT key, value FROM content_sections WHERE key LIKE 'catalog_%' OR key LIKE 'catalog.%'").all();
  const settingsMap = Object.fromEntries(rows.map(r => [r.key.replace(/^catalog\./, 'catalog_'), safeParseJson(r.value, r.value)]));

  const productOrderRows = db.prepare("SELECT id FROM products WHERE status = 'published' ORDER BY display_order ASC").all();

  res.json({
    heading: settingsMap['catalog_heading'] || 'The Collection Rail',
    subtitle: settingsMap['catalog_subtitle'] || 'INTERACTIVE CLOTHING RAIL',
    description: settingsMap['catalog_description'] || 'Crafted in heavyweight loopback. Made to endure.',
    productOrder: settingsMap['catalog_product_order'] || productOrderRows.map(p => p.id),
    railStyle: settingsMap['catalog_rail_style'] || settingsMap['catalog_railStyle'] || 'straight',
    defaultCategory: 'all',
    showStockBadge: true,
    imageScale: 100,
    imageFit: 'contain'
  });
});

// Admin Update Catalog Appearance Settings
app.put('/api/catalog-settings', middleware.adminAuth, (req, res) => {
  const data = req.body || {};
  const pairs = [
    ['catalog_heading', data.heading],
    ['catalog_subtitle', data.subtitle],
    ['catalog_description', data.description],
    ['catalog_rail_style', data.railStyle],
    ['catalog_product_order', data.productOrder]
  ];

  const upsert = db.prepare(`
    INSERT INTO content_sections (id, key, type, value, updated_at)
    VALUES (?, ?, 'json', ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
  `);

  db.transaction(() => {
    for (const [key, val] of pairs) {
      if (val === undefined) continue;
      const existing = db.prepare('SELECT id FROM content_sections WHERE key = ?').get(key);
      upsert.run(existing?.id || auth.generateId(), key, JSON.stringify(val));
    }
  })();

  logAdminAudit(req.admin, 'update_catalog_settings', 'catalog_settings', 'catalog', data, req);
  res.json({ success: true, ...data });
});

// Admin Category CRUD
app.post('/api/categories', middleware.adminAuth, (req, res) => {
  const { name, slug, description } = req.body || {};
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Category name is required.' });
  }
  const cleanSlug = (slug || name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  const existing = db.prepare('SELECT id FROM categories WHERE slug = ?').get(cleanSlug);
  if (existing) {
    return res.status(409).json({ error: 'A category with this slug already exists.' });
  }
  const id = `cat_${cleanSlug.replace(/-/g, '_')}`;
  const maxOrder = db.prepare('SELECT COALESCE(MAX(display_order), 0) AS m FROM categories').get();
  db.prepare('INSERT INTO categories (id, slug, name, description, display_order) VALUES (?, ?, ?, ?, ?)').run(
    id,
    cleanSlug,
    name.trim(),
    description || '',
    (maxOrder?.m || 0) + 1
  );
  logAdminAudit(req.admin, 'create_category', 'category', id, { name: name.trim(), slug: cleanSlug }, req);
  res.status(201).json({ id, slug: cleanSlug, name: name.trim(), description: description || '', displayOrder: (maxOrder?.m || 0) + 1 });
});

app.put('/api/categories/:id', middleware.adminAuth, (req, res) => {
  const { id } = req.params;
  const { name, slug, description, displayOrder } = req.body || {};
  const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Category not found.' });

  const nextName = name !== undefined ? name.trim() : existing.name;
  const nextSlug = slug !== undefined ? slug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') : existing.slug;
  const nextDesc = description !== undefined ? description : existing.description;
  const nextOrder = displayOrder !== undefined ? Number(displayOrder) : existing.display_order;

  db.prepare('UPDATE categories SET name = ?, slug = ?, description = ?, display_order = ? WHERE id = ?').run(
    nextName,
    nextSlug,
    nextDesc,
    nextOrder,
    id
  );
  logAdminAudit(req.admin, 'update_category', 'category', id, { name: nextName, slug: nextSlug }, req);
  res.json({ id, slug: nextSlug, name: nextName, description: nextDesc, displayOrder: nextOrder });
});

app.delete('/api/categories/:id', middleware.adminAuth, (req, res) => {
  const { id } = req.params;
  db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  logAdminAudit(req.admin, 'delete_category', 'category', id, {}, req);
  res.json({ success: true });
});

// Store Settings
app.get('/api/settings', (req, res) => {
  const rows = db.prepare('SELECT key, value FROM store_settings').all();
  const settings = Object.fromEntries(rows.map(r => [r.key, safeParseJson(r.value, r.value)]));
  
  res.json({
    storeName: settings.store_name || 'THE SOUL VASTRA',
    tagline: settings.tagline || 'Wear Your Legacy',
    brandSubtext: settings.brand_subtext || 'HAUTE STREETWEAR',
    heroHeadline: settings.hero_headline || 'Wear Your Legacy.',
    heroDescription: settings.hero_description || 'Premium heavyweight streetwear inspired by ancient discipline, relentless strength, and raw individuality. Engineered in 280–420 GSM custom loopback fabrics.',
    heroBadgeText: settings.hero_badge_text || 'あなたの遺産を着る',
    heroBadgeSub: settings.hero_badge_sub || 'NEW DROP 2026',
    currency: settings.currency || 'INR',
    freeShippingThreshold: Number(settings.free_shipping_threshold || 1999),
    contactEmail: settings.contact_email || 'concierge@thesoulvastra.com',
    supportPhone: settings.support_phone || '+91 98200 12345',
    address: settings.address || 'Studio 4, Lower Parel, Mumbai, Maharashtra 400013'
  });
});

// Admin Update Store Settings
app.put('/api/settings', middleware.adminAuth, (req, res) => {
  const data = req.body || {};
  const mapping = {
    store_name: data.storeName,
    tagline: data.tagline,
    brand_subtext: data.brandSubtext,
    hero_headline: data.heroHeadline,
    hero_description: data.heroDescription,
    hero_badge_text: data.heroBadgeText,
    hero_badge_sub: data.heroBadgeSub,
    currency: data.currency,
    free_shipping_threshold: data.freeShippingThreshold,
    contact_email: data.contactEmail,
    support_phone: data.supportPhone,
    address: data.address
  };

  const upsert = db.prepare(`
    INSERT INTO store_settings (key, value, updated_at)
    VALUES (?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
  `);

  db.transaction(() => {
    for (const [key, value] of Object.entries(mapping)) {
      if (value === undefined) continue;
      upsert.run(key, typeof value === 'string' ? value : JSON.stringify(value));
    }
  })();

  logAdminAudit(req.admin, 'update_store_settings', 'store_settings', 'global', mapping, req);
  res.json({ success: true, ...data });
});

// ============================================================================
// PASSWORDLESS CUSTOMER AUTHENTICATION (EMAIL OTP)
// ============================================================================

// 1. Send OTP to customer email
app.post('/api/auth/otp/send', middleware.otpSendLimiter, async (req, res) => {
  const { email } = req.body;
  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  const cleanEmail = email.trim().toLowerCase();

  // Cooldown check: reject if another active OTP was sent within the last 45 seconds
  const recentOtp = db.prepare(`
    SELECT created_at FROM otp_challenges
    WHERE email = ? AND used = 0
    ORDER BY created_at DESC LIMIT 1
  `).get(cleanEmail);

  if (recentOtp && recentOtp.created_at) {
    const timeStr = recentOtp.created_at.includes('T')
      ? (recentOtp.created_at.endsWith('Z') ? recentOtp.created_at : `${recentOtp.created_at}Z`)
      : `${recentOtp.created_at.replace(' ', 'T')}Z`;
    const elapsedMs = Date.now() - new Date(timeStr).getTime();
    if (elapsedMs < 45000) {
      const waitSeconds = Math.max(1, Math.ceil((45000 - elapsedMs) / 1000));
      return res.status(429).json({
        error: `Please wait ${waitSeconds} seconds before requesting a new code.`
      });
    }
  }

  // Generate 6-digit code
  const otp = auth.generateOTP();
  const codeHash = await auth.hashOTP(otp, otpPepper);
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString(); // 5 minutes validity
  const now = new Date().toISOString();

  // Invalidate any older unused codes for this email
  db.prepare('UPDATE otp_challenges SET used = 1 WHERE email = ? AND used = 0').run(cleanEmail);

  // Store new OTP challenge
  const challengeId = auth.generateId();
  db.prepare(`
    INSERT INTO otp_challenges (id, email, code_hash, expires_at, used, attempts, created_at)
    VALUES (?, ?, ?, ?, 0, 0, ?)
  `).run(challengeId, cleanEmail, codeHash, expiresAt, now);

  // Send branded transactional email
  try {
    await emailService.sendOTPEmail(cleanEmail, otp);
  } catch (err) {
    console.error('[auth] Failed to deliver OTP email:', err.message);
  }

  // In development, also output to console for instant developer convenience
  console.log(`\n======================================================`);
  console.log(`[AUTH OTP GENERATED] Email: ${cleanEmail} | OTP Code: ${otp}`);
  console.log(`======================================================\n`);

  res.json({
    success: true,
    message: `Verification code sent to ${cleanEmail}. Valid for 5 minutes.`,
    expiresIn: 300
  });
});

// 2. Verify OTP code & establish session
app.post('/api/auth/otp/verify', middleware.otpVerifyLimiter, async (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) {
    return res.status(400).json({ error: 'Email and 6-digit OTP code are required.' });
  }

  const cleanEmail = email.trim().toLowerCase();
  const cleanCode = code.trim();

  // Find active challenge
  const challenge = db.prepare(`
    SELECT * FROM otp_challenges
    WHERE email = ? AND used = 0
    ORDER BY created_at DESC LIMIT 1
  `).get(cleanEmail);

  if (!challenge) {
    return res.status(400).json({ error: 'No active code found. Please request a new code.' });
  }

  // Check expiration
  if (new Date() > new Date(challenge.expires_at)) {
    db.prepare('UPDATE otp_challenges SET used = 1 WHERE id = ?').run(challenge.id);
    return res.status(400).json({ error: 'Verification code expired. Please request a new one.' });
  }

  // Check max verification attempts (limit 5)
  if (challenge.attempts >= 5) {
    db.prepare('UPDATE otp_challenges SET used = 1 WHERE id = ?').run(challenge.id);
    return res.status(429).json({ error: 'Too many failed attempts. Code invalidated. Please request a new one.' });
  }

  // Increment attempts
  db.prepare('UPDATE otp_challenges SET attempts = attempts + 1 WHERE id = ?').run(challenge.id);

  // Verify hash
  const isValid = await auth.verifyOTP(cleanCode, challenge.code_hash, otpPepper);

  if (!isValid) {
    const remaining = 4 - challenge.attempts;
    return res.status(400).json({
      error: `Invalid verification code. ${remaining > 0 ? `${remaining} attempts remaining.` : 'Code will be invalidated.'}`
    });
  }

  // Mark challenge as used
  db.prepare('UPDATE otp_challenges SET used = 1 WHERE id = ?').run(challenge.id);

  // Find or automatically create user
  let user = db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail);
  let isNewUser = false;

  if (!user) {
    isNewUser = true;
    const userId = auth.generateId();
    const defaultName = cleanEmail.split('@')[0];
    db.prepare(`
      INSERT INTO users (id, email, name, phone, marketing_consent)
      VALUES (?, ?, ?, ?, 1)
    `).run(userId, cleanEmail, defaultName, '');
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);

    // Send welcome email
    emailService.sendWelcomeEmail(cleanEmail, defaultName).catch(() => {});
  }

  // Generate Customer JWT & Session record
  const token = auth.generateCustomerToken(user.id);
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const sessionExpires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

  db.prepare(`
    INSERT INTO customer_sessions (id, user_id, token_hash, expires_at, ip, user_agent)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    auth.generateId(),
    user.id,
    tokenHash,
    sessionExpires,
    req.ip,
    req.headers['user-agent'] || ''
  );

  // Set secure HTTP-only cookie
  res.cookie('tsv_customer_session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 30 * 24 * 60 * 60 * 1000
  });

  // Fetch saved addresses
  const addresses = db.prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC').all(user.id);

  res.json({
    success: true,
    isNewUser,
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone || '',
      addresses
    }
  });
});

// 3. Get Current Authenticated Customer Profile
app.get('/api/auth/me', middleware.customerAuth, (req, res) => {
  const user = db.prepare('SELECT id, email, name, phone, created_at FROM users WHERE id = ?').get(req.customer.id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const addresses = db.prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC').all(user.id);
  const orders = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(user.id);

  // Expand order items
  const fullOrders = orders.map(ord => {
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(ord.id);
    return {
      ...ord,
      total: Math.round(ord.total_paise / 100),
      subtotal: Math.round(ord.subtotal_paise / 100),
      discount: Math.round(ord.discount_paise / 100),
      shipping: Math.round(ord.shipping_paise / 100),
      items: items.map(it => ({
        id: it.id,
        productId: it.product_id,
        title: it.product_name_snapshot,
        size: it.size,
        color: it.color,
        quantity: it.quantity,
        price: Math.round(it.unit_price_paise / 100),
        thumbnail: it.product_image_snapshot
      }))
    };
  });

  res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone || '',
    addresses,
    orders: fullOrders
  });
});

// 4. Customer Logout
app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('tsv_customer_session');
  res.json({ success: true, message: 'Logged out successfully.' });
});

// 5. Update Profile Details
app.put('/api/auth/profile', middleware.customerAuth, (req, res) => {
  const { name, phone } = req.body;
  db.prepare(`
    UPDATE users SET name = COALESCE(?, name), phone = COALESCE(?, phone), updated_at = datetime('now')
    WHERE id = ?
  `).run(name?.trim() || null, phone?.trim() || null, req.customer.id);

  const updated = db.prepare('SELECT id, email, name, phone FROM users WHERE id = ?').get(req.customer.id);
  res.json(updated);
});

// 6. Address Book Management
app.get('/api/auth/addresses', middleware.customerAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC').all(req.customer.id);
  res.json(rows);
});

app.post('/api/auth/addresses', middleware.customerAuth, (req, res) => {
  const { fullName, line1, line2, city, state, pincode, isDefault, label } = req.body;
  if (!line1 || !city || !pincode) {
    return res.status(400).json({ error: 'Address line, city, and pincode are required.' });
  }

  const id = auth.generateId();

  if (isDefault) {
    db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(req.customer.id);
  }

  db.prepare(`
    INSERT INTO addresses (id, user_id, label, full_name, line1, line2, city, state, pincode, is_default)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    req.customer.id,
    label || 'Shipping',
    fullName || req.customer.name,
    line1.trim(),
    line2?.trim() || null,
    city.trim(),
    state?.trim() || 'Maharashtra',
    pincode.trim(),
    isDefault ? 1 : 0
  );

  const created = db.prepare('SELECT * FROM addresses WHERE id = ?').get(id);
  res.status(201).json(created);
});

app.delete('/api/auth/addresses/:id', middleware.customerAuth, (req, res) => {
  db.prepare('DELETE FROM addresses WHERE id = ? AND user_id = ?').run(req.params.id, req.customer.id);
  res.json({ success: true });
});

// ============================================================================
// PINCODE & DELIVERY ESTIMATION ENGINE (Indian Postal System)
// ============================================================================
app.post('/api/pincode/check', (req, res) => {
  const { pincode } = req.body;
  if (!pincode || typeof pincode !== 'string') {
    return res.status(400).json({ error: 'Please provide a 6-digit postal pincode.' });
  }

  const cleanPin = pincode.trim();
  if (!/^[1-9][0-9]{5}$/.test(cleanPin)) {
    return res.status(400).json({ error: 'Please enter a valid 6-digit Indian PIN code.' });
  }

  const prefix = cleanPin.slice(0, 2);
  let region = 'National Express Zone';
  let state = 'India';
  let estimatedDaysMin = 3;
  let estimatedDaysMax = 5;
  let isMetro = false;

  if (['40', '41', '42', '43', '44'].includes(prefix)) {
    state = 'Maharashtra';
    region = prefix === '40' ? 'Mumbai Metropolitan Region (Same/Next Day)' : 'Western Express Zone';
    estimatedDaysMin = prefix === '40' ? 1 : 2;
    estimatedDaysMax = prefix === '40' ? 2 : 3;
    isMetro = prefix === '40';
  } else if (['11'].includes(prefix)) {
    state = 'Delhi NCR';
    region = 'National Capital Region';
    estimatedDaysMin = 2;
    estimatedDaysMax = 3;
    isMetro = true;
  } else if (['56', '57', '58', '59'].includes(prefix)) {
    state = 'Karnataka';
    region = prefix === '56' ? 'Bangalore Metro' : 'Southern Hub';
    estimatedDaysMin = 2;
    estimatedDaysMax = 4;
    isMetro = prefix === '56';
  } else if (['60', '61', '62', '63', '64'].includes(prefix)) {
    state = 'Tamil Nadu';
    region = prefix === '60' ? 'Chennai Metro' : 'Southern Zone';
    estimatedDaysMin = 2;
    estimatedDaysMax = 4;
    isMetro = prefix === '60';
  } else if (['50', '51', '52', '53'].includes(prefix)) {
    state = 'Telangana & AP';
    region = prefix === '50' ? 'Hyderabad Metro' : 'Deccan Zone';
    estimatedDaysMin = 2;
    estimatedDaysMax = 4;
    isMetro = prefix === '50';
  } else if (['70', '71', '72', '73', '74'].includes(prefix)) {
    state = 'West Bengal';
    region = prefix === '70' ? 'Kolkata Metro' : 'Eastern Zone';
    estimatedDaysMin = 3;
    estimatedDaysMax = 5;
    isMetro = prefix === '70';
  } else if (['38', '39'].includes(prefix)) {
    state = 'Gujarat';
    region = 'Western Industrial Corridor';
    estimatedDaysMin = 2;
    estimatedDaysMax = 4;
  } else if (['12', '13', '14', '15', '16'].includes(prefix)) {
    state = 'Punjab & Haryana';
    region = 'Northern Zone';
    estimatedDaysMin = 3;
    estimatedDaysMax = 5;
  }

  const today = new Date();
  const minDate = new Date(today.getTime() + estimatedDaysMin * 24 * 60 * 60 * 1000);
  const maxDate = new Date(today.getTime() + estimatedDaysMax * 24 * 60 * 60 * 1000);

  const dateOptions = { month: 'short', day: 'numeric', weekday: 'short' };
  const deliveryRangeStr = `${minDate.toLocaleDateString('en-IN', dateOptions)} – ${maxDate.toLocaleDateString('en-IN', dateOptions)}`;

  res.json({
    serviceable: true,
    pincode: cleanPin,
    state,
    region,
    isMetro,
    estimatedDaysMin,
    estimatedDaysMax,
    deliveryDateRange: deliveryRangeStr,
    codAvailable: true,
    prepaidDiscountEligible: true,
    carrier: 'Delhivery Express Air'
  });
});

// ============================================================================
// PRODUCT REVIEWS API
// ============================================================================

app.get('/api/products/:idOrSlug/reviews', (req, res) => {
  const { idOrSlug } = req.params;
  const product = db.prepare('SELECT id FROM products WHERE id = ? OR slug = ?').get(idOrSlug, idOrSlug);
  if (!product) return res.status(404).json({ error: 'Product not found' });

  const rows = db.prepare(`
    SELECT r.*, u.name as author_name
    FROM reviews r
    LEFT JOIN users u ON r.user_id = u.id
    WHERE r.product_id = ?
    ORDER BY r.created_at DESC
  `).all(product.id);

  res.json(rows.map(r => ({
    id: r.id,
    author: r.author_name || r.title || 'Verified Owner',
    rating: r.rating,
    date: new Date(r.created_at).toLocaleDateString('en-IN', { month: 'long', day: 'numeric', year: 'numeric' }),
    title: r.title || 'Verified Customer Review',
    comment: r.body || '',
    verified: Boolean(r.is_verified),
    sizePurchased: r.size_purchased || 'L',
    fitFeedback: r.fit_feedback || 'runs oversized'
  })));
});

app.post('/api/products/:idOrSlug/reviews', (req, res) => {
  const { idOrSlug } = req.params;
  const { rating, title, comment, fitFeedback, sizePurchased, authorName } = req.body;

  const product = db.prepare('SELECT id FROM products WHERE id = ? OR slug = ?').get(idOrSlug, idOrSlug);
  if (!product) return res.status(404).json({ error: 'Product not found' });

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be between 1 and 5 stars.' });
  }

  const reviewId = auth.generateId();
  db.prepare(`
    INSERT INTO reviews (id, product_id, rating, title, body, fit_feedback, size_purchased, is_verified)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1)
  `).run(
    reviewId,
    product.id,
    Math.round(rating),
    title?.trim() || authorName?.trim() || 'Verified Purchase',
    comment?.trim() || '',
    fitFeedback || 'runs oversized',
    sizePurchased || 'L'
  );

  // Update product aggregated rating and review count
  const stats = db.prepare('SELECT COUNT(*) as count, AVG(rating) as avg_rating FROM reviews WHERE product_id = ?').get(product.id);
  db.prepare('UPDATE products SET reviews_count = ?, rating = ? WHERE id = ?').run(
    stats.count,
    Math.round((stats.avg_rating || 5.0) * 10) / 10,
    product.id
  );

  res.status(201).json({ success: true, message: 'Review submitted successfully.' });
});

// ============================================================================
// CUSTOMER WISHLIST API
// ============================================================================

app.get('/api/wishlist', (req, res) => {
  let userId = null;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const payload = auth.verifyCustomerToken(authHeader.slice(7));
    if (payload?.sub) userId = payload.sub;
  } else if (req.cookies?.tsv_customer_session) {
    const payload = auth.verifyCustomerToken(req.cookies.tsv_customer_session);
    if (payload?.sub) userId = payload.sub;
  }

  if (!userId) return res.json([]);

  const rows = db.prepare('SELECT product_id FROM wishlists WHERE user_id = ?').all(userId);
  res.json(rows.map(r => r.product_id));
});

app.post('/api/wishlist/toggle', (req, res) => {
  const { productId } = req.body;
  if (!productId) return res.status(400).json({ error: 'Product ID required' });

  let userId = null;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const payload = auth.verifyCustomerToken(authHeader.slice(7));
    if (payload?.sub) userId = payload.sub;
  } else if (req.cookies?.tsv_customer_session) {
    const payload = auth.verifyCustomerToken(req.cookies.tsv_customer_session);
    if (payload?.sub) userId = payload.sub;
  }

  if (!userId) {
    return res.json({ success: true, savedLocally: true });
  }

  const existing = db.prepare('SELECT id FROM wishlists WHERE user_id = ? AND product_id = ?').get(userId, productId);
  if (existing) {
    db.prepare('DELETE FROM wishlists WHERE id = ?').run(existing.id);
    res.json({ inWishlist: false });
  } else {
    db.prepare('INSERT INTO wishlists (id, user_id, product_id) VALUES (?, ?, ?)').run(auth.generateId(), userId, productId);
    res.json({ inWishlist: true });
  }
});

// ============================================================================
// COUPONS & DISCOUNTS ENGINE
// ============================================================================

app.post('/api/coupons/validate', (req, res) => {
  const { code, subtotal } = req.body;
  if (!code) return res.status(400).json({ error: 'Coupon code is required.' });

  const cleanCode = code.trim().toUpperCase();
  const subtotalPaise = Math.round(Number(subtotal || 0) * 100);

  const coupon = db.prepare('SELECT * FROM coupons WHERE code = ? AND is_active = 1').get(cleanCode);
  if (!coupon) {
    return res.status(404).json({ error: 'Invalid coupon code.' });
  }

  // Check expiration
  if (coupon.expires_at && new Date() > new Date(coupon.expires_at)) {
    return res.status(400).json({ error: 'This coupon has expired.' });
  }

  // Check usage limit
  if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
    return res.status(400).json({ error: 'This coupon has reached its total usage limit.' });
  }

  // Check minimum order amount
  if (subtotalPaise < coupon.min_order_paise) {
    const minOrderInr = Math.round(coupon.min_order_paise / 100);
    return res.status(400).json({
      error: `Minimum order value of ₹${minOrderInr.toLocaleString('en-IN')} required for this coupon.`
    });
  }

  let discountPaise = 0;
  if (coupon.type === 'percent') {
    discountPaise = Math.round((subtotalPaise * coupon.value) / 100);
    if (coupon.max_discount_paise && discountPaise > coupon.max_discount_paise) {
      discountPaise = coupon.max_discount_paise;
    }
  } else {
    // Fixed amount
    discountPaise = coupon.value;
  }

  res.json({
    valid: true,
    code: coupon.code,
    type: coupon.type,
    percent: coupon.type === 'percent' ? coupon.value : Math.round((discountPaise / subtotalPaise) * 100),
    discountAmount: Math.round(discountPaise / 100)
  });
});

// ============================================================================
// COMMERCE CHECKOUT & ORDERS (SERVER-SIDE PRICE AUTHORITY)
// ============================================================================

app.post('/api/orders', async (req, res) => {
  const { items, customer, paymentMethod, couponCode, shippingMethod, notes } = req.body;
  if (paymentMethod === 'razorpay' && !payments.isCheckoutAvailable()) {
    return res.status(503).json({ error: 'Online checkout is unavailable. Please choose another payment method.' });
  }

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Your cart is empty. Please add items before checking out.' });
  }

  if (!customer || !customer.fullName || !customer.email || !customer.address || !customer.city || !customer.pincode) {
    return res.status(400).json({ error: 'Please provide full customer shipping and contact details.' });
  }

  // SERVER-SIDE PRICE & INVENTORY VALIDATION (Never trust client prices)
  let subtotalPaise = 0;
  const verifiedItems = [];

  for (const item of items) {
    const productId = item.product?.id || item.productId;
    if (!productId) continue;

    const dbProduct = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
    if (!dbProduct) {
      return res.status(400).json({ error: `Article "${item.title || productId}" no longer exists in catalog.` });
    }

    if (dbProduct.status !== 'published') {
      return res.status(400).json({ error: `Article "${dbProduct.name}" is not currently available for purchase.` });
    }

    if (dbProduct.is_out_of_stock || dbProduct.stock <= 0) {
      return res.status(400).json({ error: `Article "${dbProduct.name}" is currently marked Out of Stock.` });
    }

    const orderedSize = item.size || 'L';
    const blockedSizes = safeParseJson(dbProduct.out_of_stock_sizes, []);
    const sizeStockMap = safeParseJson(dbProduct.size_stock, {});
    if (
      blockedSizes.includes(orderedSize) ||
      (sizeStockMap[orderedSize] !== undefined && sizeStockMap[orderedSize] <= 0)
    ) {
      return res.status(400).json({
        error: `Size "${orderedSize}" for "${dbProduct.name}" is currently Out of Stock.`
      });
    }

    const qty = Math.max(1, parseInt(item.quantity || 1, 10));
    if (dbProduct.stock < qty) {
      return res.status(400).json({
        error: `Insufficient stock for "${dbProduct.name}". Only ${dbProduct.stock} unit(s) remaining.`
      });
    }

    const unitPricePaise = dbProduct.price_paise;
    const itemTotalPaise = unitPricePaise * qty;
    subtotalPaise += itemTotalPaise;

    verifiedItems.push({
      productId: dbProduct.id,
      name: dbProduct.name,
      image: item.thumbnail || dbProduct.front_image || '',
      size: item.size || 'L',
      color: item.color || dbProduct.default_color || 'Vintage Black',
      sku: `${dbProduct.id}-${item.size || 'L'}`,
      quantity: qty,
      unitPricePaise,
      totalPricePaise: itemTotalPaise
    });
  }

  // Calculate Discounts
  let discountPaise = 0;
  if (couponCode) {
    const coupon = db.prepare('SELECT * FROM coupons WHERE code = ? AND is_active = 1').get(couponCode.trim().toUpperCase());
    if (coupon && subtotalPaise >= coupon.min_order_paise) {
      if (coupon.type === 'percent') {
        discountPaise = Math.round((subtotalPaise * coupon.value) / 100);
        if (coupon.max_discount_paise && discountPaise > coupon.max_discount_paise) {
          discountPaise = coupon.max_discount_paise;
        }
      } else {
        discountPaise = Math.min(coupon.value, subtotalPaise);
      }
    }
  }

  // Calculate Shipping (Free over ₹1,999)
  const freeShippingThresholdPaise = 1999 * 100;
  let shippingPaise = 0;
  if (shippingMethod === 'express') {
    shippingPaise = 199 * 100; // Priority Air
  } else if (subtotalPaise < freeShippingThresholdPaise) {
    shippingPaise = 0; // Standard express free promo
  }

  // Tax calculation (12% GST already inclusive or breakdown)
  const taxableBasePaise = subtotalPaise - discountPaise;
  const taxPaise = Math.round(taxableBasePaise * 0.12);
  const totalPaise = taxableBasePaise + shippingPaise;

  // Determine user linking if customer is signed in
  let userId = null;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const payload = auth.verifyCustomerToken(authHeader.slice(7));
    if (payload?.sub) userId = payload.sub;
  } else if (req.cookies?.tsv_customer_session) {
    const payload = auth.verifyCustomerToken(req.cookies.tsv_customer_session);
    if (payload?.sub) userId = payload.sub;
  }

  // ATOMIC DATABASE TRANSACTION (Order creation + Inventory decrement + Movement logging)
  const orderId = auth.generateId();
  const orderNumber = `TSV-${Math.floor(100000 + Math.random() * 900000)}`;
  const trackingNumber = `DELHIVERY-${Math.floor(10000000 + Math.random() * 90000000)}`;
  const isCod = paymentMethod === 'cod';

  const createOrderTx = db.transaction(() => {
    // 1. Insert Order record
    db.prepare(`
      INSERT INTO orders (
        id, order_number, user_id, guest_email, status, payment_status,
        subtotal_paise, discount_paise, coupon_code, shipping_paise, tax_paise, total_paise,
        shipping_name, shipping_email, shipping_phone,
        shipping_line1, shipping_line2, shipping_city, shipping_state, shipping_pincode, shipping_country,
        payment_method, notes
      ) VALUES (
        @id, @order_number, @user_id, @guest_email, @status, @payment_status,
        @subtotal_paise, @discount_paise, @coupon_code, @shipping_paise, @tax_paise, @total_paise,
        @shipping_name, @shipping_email, @shipping_phone,
        @shipping_line1, @shipping_line2, @shipping_city, @shipping_state, @shipping_pincode, @shipping_country,
        @payment_method, @notes
      )
    `).run({
      id: orderId,
      order_number: orderNumber,
      user_id: userId,
      guest_email: customer.email.trim().toLowerCase(),
      status: isCod ? 'confirmed' : 'pending_payment',
      payment_status: isCod ? 'cod' : 'pending',
      subtotal_paise: subtotalPaise,
      discount_paise: discountPaise,
      coupon_code: couponCode || null,
      shipping_paise: shippingPaise,
      tax_paise: taxPaise,
      total_paise: totalPaise,
      shipping_name: customer.fullName.trim(),
      shipping_email: customer.email.trim().toLowerCase(),
      shipping_phone: customer.phone ? customer.phone.trim() : '',
      shipping_line1: customer.address.trim(),
      shipping_line2: customer.apartment?.trim() || null,
      shipping_city: customer.city.trim(),
      shipping_state: customer.state?.trim() || 'Maharashtra',
      shipping_pincode: customer.pincode.trim(),
      shipping_country: 'India',
      payment_method: paymentMethod || 'upi',
      notes: notes || null
    });

    // 2. Insert Order Items & decrement inventory
    const insertItem = db.prepare(`
      INSERT INTO order_items (
        id, order_id, product_id, product_name_snapshot, product_image_snapshot,
        size, color, sku, quantity, unit_price_paise, total_price_paise
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const updateStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');
    const logMovement = db.prepare(`
      INSERT INTO inventory_movements (id, product_id, variant_info, type, quantity_delta, reason, reference_id)
      VALUES (?, ?, ?, 'sale', ?, 'Customer purchase order placed', ?)
    `);

    for (const item of verifiedItems) {
      insertItem.run(
        auth.generateId(),
        orderId,
        item.productId,
        item.name,
        item.image,
        item.size,
        item.color,
        item.sku,
        item.quantity,
        item.unitPricePaise,
        item.totalPricePaise
      );

      // Concurrency-safe inventory decrement
      updateStock.run(item.quantity, item.productId);

      // Stock movement audit trail
      logMovement.run(
        auth.generateId(),
        item.productId,
        `${item.size} / ${item.color}`,
        -item.quantity,
        orderNumber
      );
    }

    // 3. Log initial status timeline event
    db.prepare(`
      INSERT INTO order_status_events (id, order_id, from_status, to_status, actor_type, note)
      VALUES (?, ?, NULL, ?, 'customer', 'Order placed by customer via checkout')
    `).run(auth.generateId(), orderId, isCod ? 'confirmed' : 'pending_payment');

    // 4. Update coupon usage count if used
    if (couponCode) {
      db.prepare('UPDATE coupons SET used_count = used_count + 1 WHERE code = ?').run(couponCode.trim().toUpperCase());
    }
  });

  try {
    createOrderTx();
  } catch (err) {
    console.error('[checkout] Transaction failed:', err);
    return res.status(500).json({ error: 'Failed to create order. Please try again.' });
  }

  // Construct return payload
  const createdOrder = {
    id: orderId,
    orderNumber,
    createdAt: new Date().toISOString(),
    items: verifiedItems.map(it => ({
      id: `${it.productId}-${it.size}-${it.color}`,
      product: { id: it.productId, name: it.name, price: Math.round(it.unitPricePaise / 100) },
      title: it.name,
      size: it.size,
      color: it.color,
      quantity: it.quantity,
      price: Math.round(it.unitPricePaise / 100),
      thumbnail: it.image
    })),
    subtotal: Math.round(subtotalPaise / 100),
    discount: Math.round(discountPaise / 100),
    shipping: Math.round(shippingPaise / 100),
    tax: Math.round(taxPaise / 100),
    total: Math.round(totalPaise / 100),
    customer,
    paymentMethod,
    paymentStatus: isCod ? 'cod' : 'pending',
    orderStatus: isCod ? 'confirmed' : 'placed',
    trackingNumber
  };

  // If COD, queue immediate order confirmation email
  if (isCod) {
    emailService.sendOrderConfirmationEmail(createdOrder, customer).catch(() => {});
  }

  res.status(201).json(createdOrder);
});

// ============================================================================
// RAZORPAY PAYMENT ENDPOINTS
// ============================================================================

// Create Razorpay Payment Order
app.post('/api/payments/razorpay/order', async (req, res) => {
  if (!payments.isCheckoutAvailable()) {
    return res.status(503).json({ error: 'Razorpay checkout is unavailable.' });
  }

  const { orderId } = req.body;
  if (!orderId) return res.status(400).json({ error: 'Order ID is required.' });

  const order = db.prepare('SELECT * FROM orders WHERE id = ? OR order_number = ?').get(orderId, orderId);
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  try {
    const razorpayOrder = await payments.createOrder(order.order_number, order.total_paise, 'INR');

    // Store in payments table
    const paymentId = auth.generateId();
    db.prepare(`
      INSERT INTO payments (id, order_id, provider, provider_order_id, amount_paise, status)
      VALUES (?, ?, 'razorpay', ?, ?, 'created')
    `).run(paymentId, order.id, razorpayOrder.id, order.total_paise);

    res.json({
      keyId: payments.getKeyId(),
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      storeName: 'THE SOUL VASTRA',
      description: `Order ${order.order_number}`,
      customerName: order.shipping_name,
      customerEmail: order.shipping_email,
      customerPhone: order.shipping_phone
    });
  } catch (err) {
    console.error('[razorpay] Error creating order:', err);
    res.status(500).json({ error: 'Payment gateway initialization failed.' });
  }
});

// Verify Razorpay Payment Signature (Client Callback)
app.post('/api/payments/razorpay/verify', async (req, res) => {
  const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

  const order = db.prepare('SELECT * FROM orders WHERE id = ? OR order_number = ?').get(orderId, orderId);
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  const isValid = payments.verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);

  if (!isValid) {
    return res.status(400).json({ error: 'Payment signature verification failed. Untrusted transaction.' });
  }

  const payment = db.prepare(`
    SELECT id FROM payments WHERE provider = 'razorpay' AND provider_order_id = ? AND order_id = ?
  `).get(razorpayOrderId, order.id);
  if (!payment) {
    return res.status(400).json({ error: 'Payment does not match this order.' });
  }

  // Update payment status
  db.prepare(`
    UPDATE payments SET status = 'captured', provider_payment_id = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(razorpayPaymentId, payment.id);

  // Update order to paid & confirmed
  db.prepare(`
    UPDATE orders SET status = 'confirmed', payment_status = 'paid', updated_at = datetime('now')
    WHERE id = ?
  `).run(order.id);

  // Record timeline event
  db.prepare(`
    INSERT INTO order_status_events (id, order_id, from_status, to_status, actor_type, note)
    VALUES (?, ?, 'pending_payment', 'confirmed', 'system', ?)
  `).run(auth.generateId(), order.id, `Payment captured successfully via Razorpay (ID: ${razorpayPaymentId})`);

  // Send Order Confirmation Email
  const customer = {
    fullName: order.shipping_name,
    email: order.shipping_email,
    phone: order.shipping_phone,
    address: order.shipping_line1,
    city: order.shipping_city,
    state: order.shipping_state,
    pincode: order.shipping_pincode
  };

  const formattedOrder = {
    orderNumber: order.order_number,
    total: Math.round(order.total_paise / 100),
    items: db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id).map(it => ({
      title: it.product_name_snapshot,
      size: it.size,
      color: it.color,
      quantity: it.quantity,
      price: Math.round(it.unit_price_paise / 100)
    }))
  };

  emailService.sendOrderConfirmationEmail(formattedOrder, customer).catch(() => {});

  res.json({
    success: true,
    message: 'Payment verified and order confirmed.',
    orderNumber: order.order_number
  });
});

// ============================================================================
// ORDER TRACKING & RETURNS
// ============================================================================

app.get('/api/orders/track/:orderNumber', (req, res) => {
  const { orderNumber } = req.params;
  const order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(orderNumber.trim().toUpperCase());
  if (!order) {
    return res.status(404).json({ error: 'Order not found with that tracking identifier.' });
  }

  const items = db.prepare('SELECT product_name_snapshot, size, color, quantity FROM order_items WHERE order_id = ?').all(order.id);
  const events = db.prepare('SELECT to_status, note, created_at FROM order_status_events WHERE order_id = ? ORDER BY created_at ASC').all(order.id);

  res.json({
    orderNumber: order.order_number,
    status: order.status,
    createdAt: order.created_at,
    shippingCity: order.shipping_city,
    shippingState: order.shipping_state,
    items: items.map(it => ({ name: it.product_name_snapshot, size: it.size, color: it.color, quantity: it.quantity })),
    timeline: events
  });
});

// ============================================================================
// ADMIN AUTHENTICATION & PORTAL ENDPOINTS
// ============================================================================

// Admin Login
app.post('/api/admin/login', middleware.adminLoginLimiter, async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  const admin = db.prepare('SELECT * FROM admin_users WHERE username = ?').get(username.trim());
  if (!admin || !admin.is_active) {
    return res.status(401).json({ error: 'Invalid administrator credentials.' });
  }

  // Account lockout check
  if (admin.locked_until && new Date() < new Date(admin.locked_until)) {
    return res.status(423).json({ error: 'Account temporarily locked due to repeated failed logins. Please try later.' });
  }

  // Support both new bcrypt and legacy scrypt
  let isPasswordValid = false;
  if (admin.password_hash.startsWith('$2')) {
    isPasswordValid = await auth.verifyPassword(password, admin.password_hash);
  } else {
    // Legacy scrypt fallback
    const legacyAdmin = JSON.parse(fs.readFileSync(legacyAdminPath, 'utf8'));
    if (legacyAdmin && legacyAdmin.salt && legacyAdmin.hash) {
      const hash = crypto.scryptSync(password, legacyAdmin.salt, 64).toString('hex');
      isPasswordValid = crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(legacyAdmin.hash));
    }
  }

  if (!isPasswordValid) {
    db.prepare('UPDATE admin_users SET failed_logins = failed_logins + 1 WHERE id = ?').run(admin.id);
    return res.status(401).json({ error: 'Invalid administrator credentials.' });
  }

  // Reset failed logins
  db.prepare("UPDATE admin_users SET failed_logins = 0, last_login = datetime('now') WHERE id = ?").run(admin.id);

  // Generate Admin JWT
  const token = auth.generateAdminToken(admin.id);
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString();

  db.prepare(`
    INSERT INTO admin_sessions (id, admin_id, token_hash, expires_at, ip)
    VALUES (?, ?, ?, ?, ?)
  `).run(auth.generateId(), admin.id, tokenHash, expiresAt, req.ip);

  // Log admin signin
  middleware.writeAuditLog(req, {
    action: 'admin_login',
    entityType: 'admin_users',
    entityId: admin.id,
    details: { username: admin.username, role: admin.role }
  });

  res.json({
    token,
    user: {
      id: admin.id,
      username: admin.username,
      name: admin.name || 'Store Owner',
      role: admin.role
    }
  });
});

// Admin Verify Session
app.get('/api/admin/me', middleware.adminAuth, (req, res) => {
  const admin = db.prepare('SELECT id, username, email, name, role FROM admin_users WHERE id = ?').get(req.admin.id);
  if (!admin) return res.status(404).json({ error: 'Admin account not found.' });
  res.json(admin);
});

// Admin Logout
app.post('/api/admin/logout', middleware.adminAuth, (req, res) => {
  res.json({ success: true });
});

// Admin Orders Analytics
app.get('/api/orders/analytics', middleware.adminAuth, (req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  let totalRevenuePaise = 0;
  let todayOrdersCount = 0;
  let todayRevenuePaise = 0;
  let yesterdayOrdersCount = 0;
  let yesterdayRevenuePaise = 0;

  const statusCounts = {
    placed: 0,
    processing: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0
  };

  const paymentMethodCounts = {
    upi: 0,
    card: 0,
    cod: 0,
    razorpay: 0
  };

  const dateMap = {};

  orders.forEach(ord => {
    const isCancelled = ord.status === 'cancelled';
    const amountPaise = ord.total_paise || 0;
    const ordDateStr = new Date(ord.created_at).toISOString().split('T')[0];

    // Status map
    const mappedStatus = ord.status === 'confirmed' ? 'processing' : ord.status;
    if (statusCounts[mappedStatus] !== undefined) {
      statusCounts[mappedStatus]++;
    } else {
      statusCounts.placed++;
    }

    if (paymentMethodCounts[ord.payment_method] !== undefined) {
      paymentMethodCounts[ord.payment_method]++;
    }

    if (!isCancelled) {
      totalRevenuePaise += amountPaise;
      if (ordDateStr === todayStr) {
        todayOrdersCount++;
        todayRevenuePaise += amountPaise;
      } else if (ordDateStr === yesterdayStr) {
        yesterdayOrdersCount++;
        yesterdayRevenuePaise += amountPaise;
      }
    }

    if (!dateMap[ordDateStr]) {
      dateMap[ordDateStr] = {
        date: ordDateStr,
        displayDate: new Date(ord.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
        ordersCount: 0,
        totalRevenue: 0,
        aov: 0,
        itemsCount: 0
      };
    }

    dateMap[ordDateStr].ordersCount++;
    if (!isCancelled) {
      dateMap[ordDateStr].totalRevenue += Math.round(amountPaise / 100);
    }
  });

  const dailyBreakdown = Object.values(dateMap).map(day => ({
    ...day,
    aov: day.ordersCount > 0 ? Math.round(day.totalRevenue / day.ordersCount) : 0
  })).sort((a, b) => b.date.localeCompare(a.date));

  const totalOrders = orders.length;
  const nonCancelled = totalOrders - statusCounts.cancelled;
  const totalRevenue = Math.round(totalRevenuePaise / 100);

  res.json({
    totalRevenue,
    totalOrders,
    averageOrderValue: nonCancelled > 0 ? Math.round(totalRevenue / nonCancelled) : 0,
    todayOrdersCount,
    todayRevenue: Math.round(todayRevenuePaise / 100),
    yesterdayOrdersCount,
    yesterdayRevenue: Math.round(yesterdayRevenuePaise / 100),
    statusCounts,
    paymentMethodCounts,
    dailyBreakdown
  });
});

// Admin Orders List
app.get('/api/orders', middleware.adminAuth, (req, res) => {
  const { status, q } = req.query;
  let query = 'SELECT * FROM orders WHERE 1=1';
  const params = [];

  if (status && status !== 'all') {
    query += ' AND status = ?';
    params.push(status);
  }

  if (q) {
    query += ' AND (order_number LIKE ? OR shipping_name LIKE ? OR shipping_phone LIKE ? OR shipping_email LIKE ?)';
    const term = `%${q}%`;
    params.push(term, term, term, term);
  }

  query += ' ORDER BY created_at DESC';
  const orders = db.prepare(query).all(...params);

  res.json(orders.map(formatOrderRow));
});

// Admin Single Order
app.get('/api/orders/:id', middleware.adminAuth, (req, res) => {
  const { id } = req.params;
  const ord = db.prepare('SELECT * FROM orders WHERE id = ? OR order_number = ?').get(id, id);
  if (!ord) return res.status(404).json({ error: 'Order not found.' });
  res.json(formatOrderRow(ord));
});

// Admin Delete Order
app.delete('/api/orders/:id', middleware.adminAuth, (req, res) => {
  const { id } = req.params;
  db.prepare('DELETE FROM orders WHERE id = ?').run(id);
  logAdminAudit(req.admin, 'delete_order', 'order', id, {}, req);
  res.json({ success: true, deletedId: id });
});

// Admin Update Order Status & Tracking AWB
app.patch('/api/orders/:id/status', middleware.adminAuth, async (req, res) => {
  const { id } = req.params;
  const { orderStatus, paymentStatus, trackingNumber, notes } = req.body;

  const order = db.prepare('SELECT * FROM orders WHERE id = ? OR order_number = ?').get(id, id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  const oldStatus = order.status;

  db.prepare(`
    UPDATE orders SET
      status = COALESCE(?, status),
      payment_status = COALESCE(?, payment_status),
      notes = COALESCE(?, notes),
      updated_at = datetime('now')
    WHERE id = ?
  `).run(orderStatus || null, paymentStatus || null, notes !== undefined ? notes : null, order.id);

  if (trackingNumber !== undefined) {
    const existingShipment = db.prepare('SELECT id FROM shipments WHERE order_id = ?').get(order.id);
    if (existingShipment) {
      db.prepare("UPDATE shipments SET tracking_number = ?, updated_at = datetime('now') WHERE id = ?")
        .run(trackingNumber.trim(), existingShipment.id);
    } else {
      db.prepare(`
        INSERT INTO shipments (id, order_id, tracking_number, carrier, status)
        VALUES (?, ?, ?, 'Delhivery Express Air', ?)
      `).run(auth.generateId(), order.id, trackingNumber.trim(), orderStatus || order.status);
    }
  }

  if (orderStatus && orderStatus !== oldStatus) {
    db.prepare(`
      INSERT INTO order_status_events (id, order_id, from_status, to_status, actor_type, actor_id, note)
      VALUES (?, ?, ?, ?, 'admin', ?, ?)
    `).run(auth.generateId(), order.id, oldStatus, orderStatus, req.admin.id, `Status updated to ${orderStatus} by ${req.admin.username}`);

    const customer = {
      fullName: order.shipping_name,
      email: order.shipping_email
    };
    emailService.sendOrderStatusEmail(order, orderStatus, customer).catch(() => {});
  }

  logAdminAudit(req.admin, 'update_order_status', 'order', order.id, { orderStatus, paymentStatus, trackingNumber }, req);

  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(order.id);
  res.json(formatOrderRow(updated));
});

// Admin Create Product
app.post('/api/products', middleware.adminAuth, (req, res) => {
  const data = req.body;
  if (!data.name || !data.price) {
    return res.status(400).json({ error: 'Product name and price are required.' });
  }

  const id = data.id?.trim() || `TSV-${Math.floor(100 + Math.random() * 900)}`;
  const slug = (data.slug?.trim() || data.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  const pricePaise = Math.round(Number(data.price) * 100);
  const comparePricePaise = data.compareAtPrice ? Math.round(Number(data.compareAtPrice) * 100) : null;
  const maxOrder = db.prepare('SELECT COALESCE(MAX(display_order), 0) AS m FROM products').get();

  db.prepare(`
    INSERT INTO products (
      id, slug, name, category, category_name, price_paise, compare_price_paise,
      stock, status, is_out_of_stock, out_of_stock_sizes, size_stock,
      is_new, is_featured, description, fabric, fit, weight_gsm,
      care, features, sizes, colors, default_color, tags, rating, reviews_count,
      hanger_type, graphic_type, front_image, back_image, side_image, detail_images,
      image_scale, image_fit, display_order
    ) VALUES (
      @id, @slug, @name, @category, @category_name, @price_paise, @compare_price_paise,
      @stock, @status, @is_out_of_stock, @out_of_stock_sizes, @size_stock,
      @is_new, @is_featured, @description, @fabric, @fit, @weight_gsm,
      @care, @features, @sizes, @colors, @default_color, @tags, 5.0, 1,
      @hanger_type, @graphic_type, @front_image, @back_image, @side_image, @detail_images,
      @image_scale, @image_fit, @display_order
    )
  `).run({
    id,
    slug,
    name: data.name.trim().toUpperCase(),
    category: data.category || 'oversized-tees',
    category_name: data.categoryName || 'Oversized T-Shirts',
    price_paise: pricePaise,
    compare_price_paise: comparePricePaise,
    stock: Number(data.stock ?? 20),
    status: data.status || (data.isPublished !== false ? 'published' : 'draft'),
    is_out_of_stock: data.isOutOfStock ? 1 : 0,
    out_of_stock_sizes: JSON.stringify(data.outOfStockSizes || []),
    size_stock: JSON.stringify(data.sizeStock || {}),
    is_new: data.isNew ? 1 : 0,
    is_featured: data.isFeatured ? 1 : 0,
    description: data.description || 'Premium heavyweight streetwear.',
    fabric: data.fabric || '100% Combed Heavyweight Cotton (280 GSM)',
    fit: data.fit || 'Signature Oversized Boxy Streetwear Cut',
    weight_gsm: Number(data.weightGsm || 280),
    care: JSON.stringify(data.care || ['Machine wash cold inside out']),
    features: JSON.stringify(data.features || ['Ultra-heavyweight combed cotton']),
    sizes: JSON.stringify(data.sizes || ['S', 'M', 'L', 'XL', 'XXL']),
    colors: JSON.stringify(data.colors || [{ name: 'Vintage Black', hex: '#1C1C1E', tagLabel: 'BLACK' }]),
    default_color: data.defaultColor || 'Vintage Black',
    tags: JSON.stringify(data.tags || ['Oversized', 'Heavyweight']),
    hanger_type: data.hangerType || 'wood',
    graphic_type: data.graphicType || 'samurai',
    front_image: data.frontImage || null,
    back_image: data.backImage || null,
    side_image: data.sideImage || null,
    detail_images: JSON.stringify(data.detailImages || []),
    image_scale: Number(data.imageScale || 100),
    image_fit: data.imageFit || 'contain',
    display_order: (maxOrder?.m || 0) + 1
  });

  logAdminAudit(req.admin, 'create_product', 'product', id, { name: data.name.trim().toUpperCase(), price: data.price }, req);
  const created = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  res.status(201).json(formatProductRow(created));
});

// Admin Full Update Product (Supports full editing + Out-of-Stock toggle + Per-Size blocking)
app.put('/api/products/:id', middleware.adminAuth, (req, res) => {
  const { id } = req.params;
  const data = req.body || {};

  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Product not found.' });

  const pricePaise = data.price !== undefined ? Math.round(Number(data.price) * 100) : existing.price_paise;
  const comparePricePaise = data.compareAtPrice !== undefined
    ? (data.compareAtPrice ? Math.round(Number(data.compareAtPrice) * 100) : null)
    : existing.compare_price_paise;

  const nextStatus = data.status !== undefined
    ? data.status
    : data.isPublished !== undefined
    ? (data.isPublished ? 'published' : 'draft')
    : existing.status;

  const nextSlug = data.slug !== undefined && data.slug.trim()
    ? data.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-')
    : existing.slug;

  db.prepare(`
    UPDATE products SET
      name = ?,
      slug = ?,
      category = ?,
      category_name = ?,
      price_paise = ?,
      compare_price_paise = ?,
      stock = ?,
      status = ?,
      is_out_of_stock = ?,
      out_of_stock_sizes = ?,
      size_stock = ?,
      is_new = ?,
      is_featured = ?,
      description = ?,
      fabric = ?,
      fit = ?,
      weight_gsm = ?,
      care = ?,
      features = ?,
      sizes = ?,
      colors = ?,
      default_color = ?,
      tags = ?,
      front_image = ?,
      back_image = ?,
      side_image = ?,
      detail_images = ?,
      image_scale = ?,
      image_fit = ?,
      updated_at = datetime('now')
    WHERE id = ?
  `).run(
    data.name !== undefined ? data.name.trim().toUpperCase() : existing.name,
    nextSlug,
    data.category !== undefined ? data.category : existing.category,
    data.categoryName !== undefined ? data.categoryName : existing.category_name,
    pricePaise,
    comparePricePaise,
    data.stock !== undefined ? Number(data.stock) : existing.stock,
    nextStatus,
    data.isOutOfStock !== undefined ? (data.isOutOfStock ? 1 : 0) : existing.is_out_of_stock,
    data.outOfStockSizes !== undefined ? JSON.stringify(data.outOfStockSizes) : existing.out_of_stock_sizes,
    data.sizeStock !== undefined ? JSON.stringify(data.sizeStock) : existing.size_stock,
    data.isNew !== undefined ? (data.isNew ? 1 : 0) : existing.is_new,
    data.isFeatured !== undefined ? (data.isFeatured ? 1 : 0) : existing.is_featured,
    data.description !== undefined ? data.description : existing.description,
    data.fabric !== undefined ? data.fabric : existing.fabric,
    data.fit !== undefined ? data.fit : existing.fit,
    data.weightGsm !== undefined ? Number(data.weightGsm) : existing.weight_gsm,
    data.care !== undefined ? JSON.stringify(data.care) : existing.care,
    data.features !== undefined ? JSON.stringify(data.features) : existing.features,
    data.sizes !== undefined ? JSON.stringify(data.sizes) : existing.sizes,
    data.colors !== undefined ? JSON.stringify(data.colors) : existing.colors,
    data.defaultColor !== undefined ? data.defaultColor : existing.default_color,
    data.tags !== undefined ? JSON.stringify(data.tags) : existing.tags,
    data.frontImage !== undefined ? (data.frontImage || null) : existing.front_image,
    data.backImage !== undefined ? (data.backImage || null) : existing.back_image,
    data.sideImage !== undefined ? (data.sideImage || null) : existing.side_image,
    data.detailImages !== undefined ? JSON.stringify(data.detailImages) : existing.detail_images,
    data.imageScale !== undefined ? Number(data.imageScale) : existing.image_scale,
    data.imageFit !== undefined ? data.imageFit : existing.image_fit,
    id
  );

  logAdminAudit(req.admin, 'update_product', 'product', id, {
    isOutOfStock: data.isOutOfStock,
    outOfStockSizes: data.outOfStockSizes,
    stock: data.stock,
    status: nextStatus
  }, req);

  const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  res.json(formatProductRow(updated));
});

// Admin Reorder Products on Rail
app.put('/api/products-order', middleware.adminAuth, (req, res) => {
  const { productOrder } = req.body || {};
  if (!Array.isArray(productOrder)) {
    return res.status(400).json({ error: 'productOrder array is required.' });
  }

  db.transaction(() => {
    const updateOrder = db.prepare('UPDATE products SET display_order = ? WHERE id = ?');
    productOrder.forEach((prodId, idx) => {
      updateOrder.run(idx, prodId);
    });
    const existing = db.prepare('SELECT id FROM content_sections WHERE key = ?').get('catalog_product_order');
    db.prepare(`
      INSERT INTO content_sections (id, key, type, value, updated_at)
      VALUES (?, 'catalog_product_order', 'json', ?, datetime('now'))
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
    `).run(existing?.id || auth.generateId(), JSON.stringify(productOrder));
  })();

  logAdminAudit(req.admin, 'reorder_products', 'catalog', 'order', { count: productOrder.length }, req);
  res.json({ success: true, productOrder });
});

// Admin Delete Product
app.delete('/api/products/:id', middleware.adminAuth, (req, res) => {
  const { id } = req.params;
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  logAdminAudit(req.admin, 'delete_product', 'product', id, {}, req);
  res.json({ success: true, deletedId: id });
});

// Admin Image Library Listing & Deletion
app.get('/api/images', middleware.adminAuth, (req, res) => {
  const seen = new Map();
  const scanDir = (dirPath) => {
    if (!fs.existsSync(dirPath)) return;
    const files = fs.readdirSync(dirPath);
    for (const filename of files) {
      if (!/\.(jpe?g|png|webp|gif)$/i.test(filename)) continue;
      if (seen.has(filename)) continue;
      const fullPath = path.join(dirPath, filename);
      try {
        const stat = fs.statSync(fullPath);
        if (!stat.isFile()) continue;
        seen.set(filename, {
          id: filename,
          filename,
          originalName: filename,
          url: `/uploads/${filename}`,
          size: stat.size,
          mimetype: filename.endsWith('.png') ? 'image/png' : filename.endsWith('.webp') ? 'image/webp' : 'image/jpeg',
          uploadedAt: stat.mtime.toISOString()
        });
      } catch {}
    }
  };
  scanDir(publicUploadsDir);
  scanDir(uploadsDir);
  const list = Array.from(seen.values()).sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
  res.json(list);
});

app.delete('/api/images/:filename', middleware.adminAuth, (req, res) => {
  const safeName = path.basename(req.params.filename || '');
  if (!safeName) return res.status(400).json({ error: 'Invalid filename.' });
  for (const dir of [publicUploadsDir, uploadsDir]) {
    const target = path.join(dir, safeName);
    try {
      if (fs.existsSync(target) && fs.statSync(target).isFile()) {
        fs.unlinkSync(target);
      }
    } catch {}
  }
  logAdminAudit(req.admin, 'delete_image', 'image', safeName, {}, req);
  res.json({ success: true });
});

// Admin Image Upload
app.post('/api/upload', middleware.adminAuth, upload.array('photos', 8), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'No image file uploaded.' });
  }

  const uploaded = req.files.map(file => {
    if (uploadDestination !== uploadsDir) {
      // Preserve the local upload mirror when STORAGE_DIR is unset.
      try {
        fs.copyFileSync(file.path, path.join(uploadsDir, file.filename));
      } catch {}
    }

    return {
      filename: file.filename,
      url: `/uploads/${file.filename}`,
      size: file.size,
      mimetype: file.mimetype
    };
  });

  res.json({
    success: true,
    images: uploaded,
    primaryUrl: uploaded[0]?.url
  });
});

// ============================================================================
// RAZORPAY WEBHOOK RECONCILIATION
// ============================================================================
app.post('/api/webhooks/razorpay', async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  if (!payments.verifyWebhook(req.rawBody, signature)) {
    console.warn('[webhook] Razorpay signature verification failed.');
    return res.status(400).json({ error: 'Invalid webhook signature.' });
  }

  const event = req.body.event;
  const payload = req.body.payload;

  console.log(`[webhook] Received Razorpay event: ${event}`);

  if (event === 'payment.captured' || event === 'order.paid') {
    const paymentEntity = payload?.payment?.entity;
    const razorpayOrderId = paymentEntity?.order_id || payload?.order?.entity?.id;
    const paymentId = paymentEntity?.id;

    if (razorpayOrderId) {
      const paymentRow = db.prepare('SELECT * FROM payments WHERE provider_order_id = ?').get(razorpayOrderId);
      if (paymentRow) {
        db.prepare("UPDATE payments SET status = 'captured', provider_payment_id = ?, updated_at = datetime('now') WHERE id = ?")
          .run(paymentId || paymentRow.provider_payment_id, paymentRow.id);

        db.prepare("UPDATE orders SET status = 'confirmed', payment_status = 'paid', updated_at = datetime('now') WHERE id = ?")
          .run(paymentRow.order_id);

        db.prepare(`
          INSERT INTO order_status_events (id, order_id, from_status, to_status, actor_type, note)
          VALUES (?, ?, 'pending_payment', 'confirmed', 'webhook', ?)
        `).run(auth.generateId(), paymentRow.order_id, `Payment confirmed via webhook (${paymentId || 'captured'})`);
      }
    }
  }

  res.json({ status: 'ok' });
});

// ============================================================================
// ADMIN SAAS SUITE: COUPONS, CRM, REVIEWS, AUDIT LOGS, CREDENTIALS
// ============================================================================

// Admin Coupons CRUD
app.get('/api/admin/coupons', middleware.adminAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM coupons ORDER BY created_at DESC').all();
  res.json(rows.map(r => ({
    id: r.id,
    code: r.code,
    type: r.type,
    value: r.type === 'percent' ? r.value : Math.round(r.value / 100),
    minOrder: Math.round((r.min_order_paise || 0) / 100),
    maxDiscount: r.max_discount_paise ? Math.round(r.max_discount_paise / 100) : null,
    usageLimit: r.usage_limit,
    usedCount: r.used_count || 0,
    expiresAt: r.expires_at,
    isActive: Boolean(r.is_active),
    createdAt: r.created_at
  })));
});

app.post('/api/admin/coupons', middleware.adminAuth, (req, res) => {
  const { code, type, value, minOrder, maxDiscount, usageLimit, expiresAt } = req.body;
  if (!code || !type || value === undefined) {
    return res.status(400).json({ error: 'Code, type, and value are required.' });
  }

  const cleanCode = code.trim().toUpperCase();
  const id = auth.generateId();
  const valPaise = type === 'percent' ? Number(value) : Math.round(Number(value) * 100);
  const minOrderPaise = minOrder ? Math.round(Number(minOrder) * 100) : 0;
  const maxDiscountPaise = maxDiscount ? Math.round(Number(maxDiscount) * 100) : null;

  db.prepare(`
    INSERT INTO coupons (id, code, type, value, min_order_paise, max_discount_paise, usage_limit, expires_at, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
  `).run(id, cleanCode, type, valPaise, minOrderPaise, maxDiscountPaise, usageLimit || null, expiresAt || null);

  const created = db.prepare('SELECT * FROM coupons WHERE id = ?').get(id);
  res.status(201).json(created);
});

app.put('/api/admin/coupons/:id', middleware.adminAuth, (req, res) => {
  const { id } = req.params;
  const { isActive, usageLimit, expiresAt } = req.body;

  db.prepare(`
    UPDATE coupons SET
      is_active = COALESCE(?, is_active),
      usage_limit = COALESCE(?, usage_limit),
      expires_at = COALESCE(?, expires_at)
    WHERE id = ?
  `).run(isActive !== undefined ? (isActive ? 1 : 0) : null, usageLimit || null, expiresAt || null, id);

  const updated = db.prepare('SELECT * FROM coupons WHERE id = ?').get(id);
  res.json(updated);
});

app.delete('/api/admin/coupons/:id', middleware.adminAuth, (req, res) => {
  db.prepare('DELETE FROM coupons WHERE id = ?').run(req.params.id);
  res.json({ success: true, deletedId: req.params.id });
});

// Admin Customers Directory / CRM
app.get('/api/admin/customers', middleware.adminAuth, (req, res) => {
  const users = db.prepare('SELECT * FROM users ORDER BY created_at DESC').all();

  const enriched = users.map(u => {
    const orders = db.prepare('SELECT id, order_number, total_paise, status, created_at FROM orders WHERE user_id = ? OR guest_email = ? ORDER BY created_at DESC').all(u.id, u.email);
    const addresses = db.prepare('SELECT * FROM addresses WHERE user_id = ?').all(u.id);

    const totalSpentPaise = orders.reduce((sum, o) => o.status !== 'cancelled' ? sum + (o.total_paise || 0) : sum, 0);

    return {
      id: u.id,
      email: u.email,
      name: u.name,
      phone: u.phone,
      totalOrders: orders.length,
      totalSpent: Math.round(totalSpentPaise / 100),
      createdAt: u.created_at,
      addresses,
      recentOrders: orders.slice(0, 5).map(o => ({
        id: o.id,
        orderNumber: o.order_number,
        total: Math.round(o.total_paise / 100),
        status: o.status,
        date: o.created_at
      }))
    };
  });

  res.json(enriched);
});

// Admin Reviews Moderation
app.get('/api/admin/reviews', middleware.adminAuth, (req, res) => {
  const rows = db.prepare(`
    SELECT r.*, p.name as product_name, p.slug as product_slug, u.name as user_name
    FROM reviews r
    LEFT JOIN products p ON r.product_id = p.id
    LEFT JOIN users u ON r.user_id = u.id
    ORDER BY r.created_at DESC
  `).all();

  res.json(rows);
});

app.delete('/api/admin/reviews/:id', middleware.adminAuth, (req, res) => {
  db.prepare('DELETE FROM reviews WHERE id = ?').run(req.params.id);
  res.json({ success: true, deletedId: req.params.id });
});

app.patch('/api/admin/reviews/:id/verify', middleware.adminAuth, (req, res) => {
  const { isVerified } = req.body;
  db.prepare('UPDATE reviews SET is_verified = ? WHERE id = ?').run(isVerified ? 1 : 0, req.params.id);
  res.json({ success: true });
});

// Admin Credentials Update
app.put('/api/admin/credentials', middleware.adminAuth, async (req, res) => {
  const { currentPassword, newUsername, newPassword, newEmail } = req.body;
  if (!currentPassword) {
    return res.status(400).json({ error: 'Current password is required to verify identity.' });
  }

  const admin = db.prepare('SELECT * FROM admin_users WHERE id = ?').get(req.admin.id);
  if (!admin) return res.status(404).json({ error: 'Admin account not found.' });

  let isValid = false;
  if (admin.password_hash.startsWith('$2')) {
    isValid = await auth.verifyPassword(currentPassword, admin.password_hash);
  } else {
    const legacyAdmin = JSON.parse(fs.readFileSync(legacyAdminPath, 'utf8'));
    if (legacyAdmin && legacyAdmin.salt && legacyAdmin.hash) {
      const hash = crypto.scryptSync(currentPassword, legacyAdmin.salt, 64).toString('hex');
      isValid = crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(legacyAdmin.hash));
    }
  }

  if (!isValid) {
    return res.status(401).json({ error: 'Incorrect current password.' });
  }

  let newHash = admin.password_hash;
  if (newPassword && newPassword.trim().length >= 8) {
    newHash = await auth.hashPassword(newPassword.trim());
  }

  db.prepare(`
    UPDATE admin_users SET
      username = COALESCE(?, username),
      email = COALESCE(?, email),
      password_hash = ?
    WHERE id = ?
  `).run(newUsername?.trim() || null, newEmail?.trim() || null, newHash, admin.id);

  middleware.writeAuditLog(req, {
    action: 'admin_credentials_updated',
    entityType: 'admin_users',
    entityId: admin.id,
    details: { usernameChanged: Boolean(newUsername), passwordChanged: Boolean(newPassword) }
  });

  res.json({ success: true, message: 'Admin credentials updated successfully.' });
});

// Admin Audit Logs
app.get('/api/admin/audit-logs', middleware.adminAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 100').all();
  res.json(rows);
});

// ─── Production Frontend Static Serving (SPA Fallback) ──────────────────────
const distDir = path.join(rootDir, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    // Only pass through non-API & non-Upload routes to React frontend
    if (req.method === 'GET' && !req.path.startsWith('/api') && !req.path.startsWith('/uploads')) {
      return res.sendFile(path.join(distDir, 'index.html'));
    }
    next();
  });
}

// Start Server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n════════════════════════════════════════════════════════════`);
  console.log(`[THE SOUL VASTRA] Production Server Live on http://127.0.0.1:${PORT}`);
  console.log(`[THE SOUL VASTRA] SQLite WAL Database: ACTIVE`);
  const gatewayStatus = payments.isConfigured() ? 'CONFIGURED' : payments.isCheckoutAvailable() ? 'SIMULATED' : 'UNAVAILABLE';
  console.log(`[THE SOUL VASTRA] Razorpay Gateway: ${gatewayStatus}`);
  console.log(`════════════════════════════════════════════════════════════\n`);
});
