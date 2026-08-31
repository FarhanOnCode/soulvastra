-- SEED DATA FOR THE SOUL VASTRA PHASE 1 E-COMMERCE

-- 1. Create default users via Auth API (Simulated direct insertion into auth.users is complex, we will create them directly in auth schema)
-- NOTE: In a real environment, you'd use the Supabase Auth API to sign up, which then triggers the profile creation.
-- For local testing, we manually insert into auth.users and let the trigger handle profiles.

DO $$
DECLARE
  admin_id uuid := '00000000-0000-0000-0000-000000000001';
  customer_id uuid := '00000000-0000-0000-0000-000000000002';
BEGIN
  -- Insert Admin
  INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES (
    admin_id, '00000000-0000-0000-0000-000000000000', 'admin@noirthread.demo', crypt('Admin@123', gen_salt('bf')), now(), '{"provider": "email", "providers": ["email"]}', '{"first_name": "Admin", "last_name": "User", "role": "ADMIN"}', now(), now(), 'authenticated', '', '', '', ''
  ) ON CONFLICT DO NOTHING;

  -- Insert Customer
  INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES (
    customer_id, '00000000-0000-0000-0000-000000000000', 'customer@noirthread.demo', crypt('Customer@123', gen_salt('bf')), now(), '{"provider": "email", "providers": ["email"]}', '{"first_name": "Demo", "last_name": "Customer", "role": "CUSTOMER"}', now(), now(), 'authenticated', '', '', '', ''
  ) ON CONFLICT DO NOTHING;
  
  -- The profiles trigger will create profiles for them.
END $$;

-- 2. Insert Categories
INSERT INTO categories (id, name, slug, description, is_active) VALUES
('c1000000-0000-0000-0000-000000000000', 'Oversized Tees', 'oversized-tees', 'Relaxed fit, streetwear style oversized t-shirts.', true),
('c2000000-0000-0000-0000-000000000000', 'Graphic Tees', 'graphic-tees', 'Bold graphics and aesthetic prints.', true),
('c3000000-0000-0000-0000-000000000000', 'Minimalist', 'minimalist', 'Clean, subtle designs for everyday wear.', true),
('c4000000-0000-0000-0000-000000000000', 'Anime Collection', 'anime-collection', 'Japanese culture inspired streetwear.', true),
('c5000000-0000-0000-0000-000000000000', 'Heavyweight', 'heavyweight', 'Premium 240+ GSM thick cotton.', true),
('c6000000-0000-0000-0000-000000000000', 'Cyberpunk', 'cyberpunk', 'Futuristic, neon-infused designs.', true),
('c7000000-0000-0000-0000-000000000000', 'Vintage Wash', 'vintage-wash', 'Acid wash and vintage treated garments.', true),
('c8000000-0000-0000-0000-000000000000', 'Essentials', 'essentials', 'The core Soul Vastra pieces.', true)
ON CONFLICT DO NOTHING;

-- 3. Insert Collections
INSERT INTO collections (id, name, slug, description, is_active) VALUES
('col10000-0000-0000-0000-000000000000', 'Summer Drop 26', 'summer-drop-26', 'The latest summer collection.', true),
('col20000-0000-0000-0000-000000000000', 'Best Sellers', 'best-sellers', 'Our most loved pieces.', true),
('col30000-0000-0000-0000-000000000000', 'New Arrivals', 'new-arrivals', 'Fresh out of the factory.', true),
('col40000-0000-0000-0000-000000000000', 'Limited Edition', 'limited-edition', 'Once they are gone, they are gone.', true)
ON CONFLICT DO NOTHING;

-- 4. Insert Products (First 5 of 30)
INSERT INTO products (id, name, slug, description, category_id, base_price, compare_at_price, material, gsm, fit, care_instructions, is_published, is_featured, is_best_seller, is_new_arrival) VALUES
('p1000000-0000-0000-0000-000000000001', 'Midnight Tokyo Oversized', 'midnight-tokyo-oversized', 'Premium heavy cotton tee with high-density Tokyo skyline print.', 'c1000000-0000-0000-0000-000000000000', 1299, 1999, '100% Cotton', '240 GSM', 'Oversized Drop Shoulder', 'Machine wash cold. Do not iron on print.', true, true, true, true),
('p1000000-0000-0000-0000-000000000002', 'Noir Essential Blank', 'noir-essential-blank', 'The perfect blank tee for your everyday wardrobe.', 'c3000000-0000-0000-0000-000000000000', 899, 1299, '100% Combed Cotton', '220 GSM', 'Relaxed Fit', 'Machine wash cold.', true, false, true, false),
('p1000000-0000-0000-0000-000000000003', 'Cyber Samurai Graphic', 'cyber-samurai-graphic', 'Futuristic samurai artwork on our signature heavyweight tee.', 'c2000000-0000-0000-0000-000000000000', 1499, 2199, '100% Cotton', '240 GSM', 'Oversized', 'Machine wash cold. Turn inside out.', true, true, false, true),
('p1000000-0000-0000-0000-000000000004', 'Acid Wash Vintage Tee', 'acid-wash-vintage', 'Treated with custom acid wash for a unique vintage look.', 'c7000000-0000-0000-0000-000000000000', 1599, 2499, '100% Cotton', '240 GSM', 'Boxy Fit', 'Wash separately for first wash.', true, false, false, true),
('p1000000-0000-0000-0000-000000000005', 'Akira Project Anime Tee', 'akira-project-anime', 'Limited edition anime inspired drop.', 'c4000000-0000-0000-0000-000000000000', 1699, 2499, '100% Cotton', '240 GSM', 'Oversized', 'Machine wash cold.', true, true, true, false)
ON CONFLICT DO NOTHING;

-- Product Images
INSERT INTO product_images (product_id, image_url, is_primary) VALUES
('p1000000-0000-0000-0000-000000000001', 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&q=80', true),
('p1000000-0000-0000-0000-000000000002', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80', true),
('p1000000-0000-0000-0000-000000000003', 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&q=80', true),
('p1000000-0000-0000-0000-000000000004', 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=800&q=80', true),
('p1000000-0000-0000-0000-000000000005', 'https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=800&q=80', true)
ON CONFLICT DO NOTHING;

-- Product Variants
-- Product 1 Variants
INSERT INTO product_variants (product_id, sku, size, color, price, stock_quantity) VALUES
('p1000000-0000-0000-0000-000000000001', 'MT-OVR-BLK-S', 'S', 'Black', 1299, 15),
('p1000000-0000-0000-0000-000000000001', 'MT-OVR-BLK-M', 'M', 'Black', 1299, 25),
('p1000000-0000-0000-0000-000000000001', 'MT-OVR-BLK-L', 'L', 'Black', 1299, 10),
('p1000000-0000-0000-0000-000000000001', 'MT-OVR-BLK-XL', 'XL', 'Black', 1299, 5)
ON CONFLICT DO NOTHING;

-- Product 2 Variants
INSERT INTO product_variants (product_id, sku, size, color, price, stock_quantity) VALUES
('p1000000-0000-0000-0000-000000000002', 'NEB-WHT-S', 'S', 'White', 899, 50),
('p1000000-0000-0000-0000-000000000002', 'NEB-WHT-M', 'M', 'White', 899, 100),
('p1000000-0000-0000-0000-000000000002', 'NEB-WHT-L', 'L', 'White', 899, 80),
('p1000000-0000-0000-0000-000000000002', 'NEB-WHT-XL', 'XL', 'White', 899, 40)
ON CONFLICT DO NOTHING;

-- 5. Insert Coupons
INSERT INTO coupons (code, discount_type, discount_value, min_order_value) VALUES
('WELCOME10', 'PERCENTAGE', 10, 0),
('DROP200', 'FIXED', 200, 1500),
('FREESHIP', 'FREE_SHIPPING', 0, 1000)
ON CONFLICT DO NOTHING;

-- 6. Insert Store Settings
INSERT INTO store_settings (key, value_json) VALUES
('store_info', '{"name": "THE SOUL VASTRA", "email": "contact@soulvastra.com", "phone": "+91 9876543210"}'),
('shipping_rates', '{"standard": 100, "express": 250, "free_threshold": 999}')
ON CONFLICT DO NOTHING;
