// server/migrate.js — Migration & seed script for The Soul Vastra
// Run: node server/migrate.js
// Safe to run multiple times (upsert pattern).

import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';
import db from './db.js';
import { legacyAdminPath, seedDir } from './storage.js';

const require = createRequire(import.meta.url);
const { v4: uuidv4 } = require('uuid');

const __filename = fileURLToPath(import.meta.url);

// ─── Helpers ─────────────────────────────────────────────────────────────────

function readJson(filePath, defaultValue = null) {
  try {
    if (!fs.existsSync(filePath)) return defaultValue;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    console.warn(`[migrate] Could not read ${path.basename(filePath)}:`, err.message);
    return defaultValue;
  }
}

function stringify(value) {
  if (value === undefined || value === null) return null;
  if (typeof value === 'string') return value;
  return JSON.stringify(value);
}

// ─── Migrate Categories ───────────────────────────────────────────────────────

function migrateCategories() {
  const categories = readJson(path.join(seedDir, 'categories.json'), []);
  if (!categories.length) {
    console.log('[migrate] categories.json is empty — skipping categories.');
    return 0;
  }

  const upsert = db.prepare(`
    INSERT INTO categories (id, slug, name, description, display_order)
    VALUES (@id, @slug, @name, @description, @display_order)
    ON CONFLICT(id) DO UPDATE SET
      slug          = excluded.slug,
      name          = excluded.name,
      description   = excluded.description,
      display_order = excluded.display_order
  `);

  let count = 0;
  const run = db.transaction(() => {
    for (const cat of categories) {
      upsert.run({
        id:            cat.id || uuidv4(),
        slug:          cat.slug,
        name:          cat.name,
        description:   cat.description || null,
        display_order: cat.displayOrder ?? 0
      });
      count++;
    }
  });
  run();

  console.log(`[migrate] ✓ Categories migrated: ${count}`);
  return count;
}

// ─── Migrate Products ─────────────────────────────────────────────────────────

function migrateProducts() {
  const products = readJson(path.join(seedDir, 'products.json'), []);
  if (!products.length) {
    console.log('[migrate] products.json is empty — skipping products.');
    return 0;
  }

  // Build category slug → id map for FK linking
  const catRows = db.prepare('SELECT id, slug FROM categories').all();
  const catBySlug = Object.fromEntries(catRows.map(r => [r.slug, r.id]));

  const upsert = db.prepare(`
    INSERT INTO products (
      id, slug, name, category_id, category, category_name,
      price_paise, compare_price_paise, stock, status,
      is_new, is_featured,
      description, fabric, fit, weight_gsm,
      care, features, sizes, colors, default_color, tags,
      rating, reviews_count,
      hanger_type, graphic_type,
      front_image, back_image, side_image, detail_images,
      image_scale, image_fit,
      seo_title, seo_description,
      display_order, created_at, updated_at
    ) VALUES (
      @id, @slug, @name, @category_id, @category, @category_name,
      @price_paise, @compare_price_paise, @stock, @status,
      @is_new, @is_featured,
      @description, @fabric, @fit, @weight_gsm,
      @care, @features, @sizes, @colors, @default_color, @tags,
      @rating, @reviews_count,
      @hanger_type, @graphic_type,
      @front_image, @back_image, @side_image, @detail_images,
      @image_scale, @image_fit,
      @seo_title, @seo_description,
      @display_order, @created_at, @updated_at
    )
    ON CONFLICT(id) DO UPDATE SET
      slug                = excluded.slug,
      name                = excluded.name,
      category_id         = excluded.category_id,
      category            = excluded.category,
      category_name       = excluded.category_name,
      price_paise         = excluded.price_paise,
      compare_price_paise = excluded.compare_price_paise,
      stock               = excluded.stock,
      status              = excluded.status,
      is_new              = excluded.is_new,
      is_featured         = excluded.is_featured,
      description         = excluded.description,
      fabric              = excluded.fabric,
      fit                 = excluded.fit,
      weight_gsm          = excluded.weight_gsm,
      care                = excluded.care,
      features            = excluded.features,
      sizes               = excluded.sizes,
      colors              = excluded.colors,
      default_color       = excluded.default_color,
      tags                = excluded.tags,
      rating              = excluded.rating,
      reviews_count       = excluded.reviews_count,
      hanger_type         = excluded.hanger_type,
      graphic_type        = excluded.graphic_type,
      front_image         = excluded.front_image,
      back_image          = excluded.back_image,
      side_image          = excluded.side_image,
      detail_images       = excluded.detail_images,
      image_scale         = excluded.image_scale,
      image_fit           = excluded.image_fit,
      seo_title           = excluded.seo_title,
      seo_description     = excluded.seo_description,
      display_order       = excluded.display_order,
      updated_at          = excluded.updated_at
  `);

  let count = 0;
  const run = db.transaction(() => {
    products.forEach((p, idx) => {
      // Determine status
      let status = p.status || (p.isPublished ? 'published' : 'draft');

      upsert.run({
        id:                   p.id || uuidv4(),
        slug:                 p.slug || p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name:                 p.name,
        category_id:          catBySlug[p.category] || null,
        category:             p.category || null,
        category_name:        p.categoryName || null,
        price_paise:          Math.round((p.price || 0) * 100),
        compare_price_paise:  p.compareAtPrice ? Math.round(p.compareAtPrice * 100) : null,
        stock:                p.stock ?? 0,
        status,
        is_new:               p.isNew ? 1 : 0,
        is_featured:          p.isFeatured ? 1 : 0,
        description:          p.description || null,
        fabric:               p.fabric || null,
        fit:                  p.fit || null,
        weight_gsm:           p.weightGsm || null,
        care:                 stringify(p.care),
        features:             stringify(p.features),
        sizes:                stringify(p.sizes),
        colors:               stringify(p.colors),
        default_color:        p.defaultColor || null,
        tags:                 stringify(p.tags),
        rating:               p.rating ?? 5.0,
        reviews_count:        p.reviewsCount ?? 0,
        hanger_type:          p.hangerType || 'wood',
        graphic_type:         p.graphicType || 'samurai',
        front_image:          p.frontImage || null,
        back_image:           p.backImage || null,
        side_image:           p.sideImage || null,
        detail_images:        stringify(p.detailImages || []),
        image_scale:          p.imageScale ?? 100,
        image_fit:            p.imageFit || 'contain',
        seo_title:            p.seoTitle || null,
        seo_description:      p.seoDescription || null,
        display_order:        idx,
        created_at:           p.createdAt || new Date().toISOString(),
        updated_at:           p.updatedAt || new Date().toISOString()
      });
      count++;
    });
  });
  run();

  console.log(`[migrate] ✓ Products migrated: ${count}`);
  return count;
}

// ─── Migrate Admin User ───────────────────────────────────────────────────────

function migrateAdmin() {
  const admin = readJson(legacyAdminPath);
  if (!admin) {
    console.log('[migrate] admin.json not found — skipping admin user.');
    return 0;
  }

  // The existing admin uses a custom scrypt hash (salt+hash fields).
  // We store the raw hash field as password_hash. It won't be bcrypt-compatible
  // for the new JWT auth, but we preserve it here as a migration artifact.
  // The admin can reset their password on first login via the new system.
  const passwordHash = admin.hash
    ? `scrypt:${admin.salt}:${admin.hash}` // Marked so the new auth knows it's legacy
    : '$2b$12$placeholder-must-reset-password';

  const existing = db.prepare('SELECT id FROM admin_users WHERE username = ?').get(admin.username);

  if (existing) {
    console.log(`[migrate] ✓ Admin user '${admin.username}' already exists — skipping insert.`);
    return 0;
  }

  const adminId = uuidv4();
  db.prepare(`
    INSERT INTO admin_users (id, username, email, name, role, password_hash, is_active, created_at)
    VALUES (?, ?, ?, ?, 'super_admin', ?, 1, ?)
  `).run(
    adminId,
    admin.username || 'admin',
    admin.email || 'admin@thesoulvastra.com',
    admin.name || 'Soul Vastra Owner',
    passwordHash,
    admin.createdAt || new Date().toISOString()
  );

  console.log(`[migrate] ✓ Admin user created: ${admin.username} (id: ${adminId})`);
  console.log('[migrate] ⚠  Legacy scrypt hash preserved. Admin should reset password via new system.');
  return 1;
}

// ─── Seed Store Settings ──────────────────────────────────────────────────────

function seedStoreSettings() {
  const settings = readJson(path.join(seedDir, 'storeSettings.json'), {});
  const entries = Object.entries(settings);
  if (!entries.length) {
    console.log('[migrate] storeSettings.json is empty — skipping store settings.');
    return 0;
  }

  const upsert = db.prepare(`
    INSERT INTO store_settings (key, value, updated_at)
    VALUES (?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
  `);

  const run = db.transaction(() => {
    for (const [key, value] of entries) {
      upsert.run(key, typeof value === 'string' ? value : JSON.stringify(value));
    }
  });
  run();

  console.log(`[migrate] ✓ Store settings seeded: ${entries.length} keys`);
  return entries.length;
}

// ─── Seed Catalog Settings as Content Sections ───────────────────────────────

function seedCatalogSettings() {
  const settings = readJson(path.join(seedDir, 'catalogSettings.json'), {});
  const entries = Object.entries(settings);
  if (!entries.length) {
    console.log('[migrate] catalogSettings.json is empty — skipping content sections.');
    return 0;
  }

  const upsert = db.prepare(`
    INSERT INTO content_sections (id, key, type, value, updated_at)
    VALUES (?, ?, 'json', ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
  `);

  const run = db.transaction(() => {
    for (const [key, value] of entries) {
      const existing = db.prepare('SELECT id FROM content_sections WHERE key = ?').get(`catalog.${key}`);
      const id = existing?.id || uuidv4();
      upsert.run(id, `catalog.${key}`, typeof value === 'string' ? value : JSON.stringify(value));
    }
  });
  run();

  console.log(`[migrate] ✓ Catalog content sections seeded: ${entries.length} keys`);
  return entries.length;
}

// ─── Seed Default Promotional Coupons ─────────────────────────────────────────

function seedDefaultCoupons() {
  const existing = db.prepare('SELECT COUNT(*) AS cnt FROM coupons').get();
  if (existing.cnt > 0) return 0;

  const insert = db.prepare(`
    INSERT OR IGNORE INTO coupons (id, code, type, value, min_order_paise, max_discount_paise, usage_limit, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1)
  `);

  insert.run('coup_soul10', 'SOUL10', 'percent', 10, 199900, 100000, 1000);
  insert.run('coup_legacy20', 'LEGACY20', 'percent', 20, 399900, 200000, 500);
  return 2;
}

// ─── Exportable Main Migration Runner ────────────────────────────────────────

export function runMigration({ silent = false } = {}) {
  if (!silent) {
    console.log('\n╔════════════════════════════════════════════╗');
    console.log('║   The Soul Vastra — Database Migration     ║');
    console.log('╚════════════════════════════════════════════╝\n');
  }

  const stats = {
    categories:    migrateCategories(),
    products:      migrateProducts(),
    admin:         migrateAdmin(),
    storeSettings: seedStoreSettings(),
    catalogKeys:   seedCatalogSettings(),
    coupons:       seedDefaultCoupons()
  };

  if (!silent) {
    console.log('\n── Summary ──────────────────────────────────');
    console.log(`   Categories:     ${stats.categories}`);
    console.log(`   Products:       ${stats.products}`);
    console.log(`   Admin users:    ${stats.admin}`);
    console.log(`   Store settings: ${stats.storeSettings}`);
    console.log(`   Catalog keys:   ${stats.catalogKeys}`);
    console.log(`   Coupons seeded: ${stats.coupons}`);
    console.log('────────────────────────────────────────────');
    console.log('✓ Migration complete.\n');
  }
  return stats;
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isDirectRun) {
  runMigration({ silent: false });
}
