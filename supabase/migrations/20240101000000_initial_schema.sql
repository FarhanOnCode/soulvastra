-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table
create table profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text unique not null,
  first_name text,
  last_name text,
  phone text,
  role text default 'CUSTOMER' check (role in ('CUSTOMER', 'ADMIN')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Categories table
create table categories (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  slug text unique not null,
  description text,
  image_url text,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Collections table
create table collections (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  slug text unique not null,
  description text,
  banner_url text,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Products table
create table products (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  slug text unique not null,
  description text,
  category_id uuid references categories(id) on delete set null,
  base_price numeric(10, 2) not null,
  compare_at_price numeric(10, 2),
  cost_price numeric(10, 2),
  discount numeric(5, 2),
  material text,
  gsm text,
  fit text,
  care_instructions text,
  tags text[],
  is_published boolean default true,
  is_featured boolean default false,
  is_best_seller boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Collection Products
create table collection_products (
  collection_id uuid references collections(id) on delete cascade not null,
  product_id uuid references products(id) on delete cascade not null,
  primary key (collection_id, product_id)
);

-- Product Images
create table product_images (
  id uuid default uuid_generate_v4() primary key,
  product_id uuid references products(id) on delete cascade not null,
  image_url text not null,
  is_primary boolean default false,
  display_order integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Product Variants
create table product_variants (
  id uuid default uuid_generate_v4() primary key,
  product_id uuid references products(id) on delete cascade not null,
  sku text unique not null,
  size text not null,
  color text,
  price numeric(10, 2),
  stock_quantity integer default 0,
  low_stock_threshold integer default 5,
  status text default 'ACTIVE',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Coupons
create table coupons (
  id uuid default uuid_generate_v4() primary key,
  code text unique not null,
  discount_type text check (discount_type in ('PERCENTAGE', 'FIXED', 'FREE_SHIPPING')) not null,
  discount_value numeric(10, 2) not null,
  min_order_value numeric(10, 2) default 0,
  max_discount_value numeric(10, 2),
  start_date timestamp with time zone,
  expiry_date timestamp with time zone,
  usage_limit integer,
  times_used integer default 0,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Orders
create table orders (
  id uuid default uuid_generate_v4() primary key,
  order_number text unique not null,
  user_id uuid references profiles(id) on delete set null,
  status text default 'PENDING',
  payment_method text not null,
  payment_status text default 'PENDING',
  shipping_method text not null,
  discount_amount numeric(10, 2) default 0,
  tax_amount numeric(10, 2) default 0,
  shipping_amount numeric(10, 2) default 0,
  total_amount numeric(10, 2) not null,
  address_data jsonb not null,
  coupon_id uuid references coupons(id) on delete set null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Order Items
create table order_items (
  id uuid default uuid_generate_v4() primary key,
  order_id uuid references orders(id) on delete cascade not null,
  product_variant_id uuid references product_variants(id) on delete set null,
  quantity integer not null,
  price_at_time numeric(10, 2) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Addresses
create table addresses (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  house_flat text not null,
  street text not null,
  area text,
  city text not null,
  state text not null,
  pin_code text not null,
  is_default boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Wishlists
create table wishlists (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  product_id uuid references products(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (user_id, product_id)
);

-- Cart Items
create table cart_items (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  product_variant_id uuid references product_variants(id) on delete cascade not null,
  quantity integer default 1 not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (user_id, product_variant_id)
);

-- Reviews
create table reviews (
  id uuid default uuid_generate_v4() primary key,
  product_id uuid references products(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  rating integer check (rating >= 1 and rating <= 5) not null,
  review_text text,
  image_url text,
  is_approved boolean default false,
  is_featured boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Homepage Content
create table homepage_content (
  id uuid default uuid_generate_v4() primary key,
  section text unique not null,
  content_json jsonb not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Store Settings
create table store_settings (
  id uuid default uuid_generate_v4() primary key,
  key text unique not null,
  value_json jsonb not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Set up triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_homepage_content_updated_at BEFORE UPDATE ON homepage_content FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_store_settings_updated_at BEFORE UPDATE ON store_settings FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- Row Level Security (RLS) Configuration

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE collection_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE homepage_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_settings ENABLE ROW LEVEL SECURITY;

-- Helper function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin(user_id uuid)
RETURNS BOOLEAN AS $$
DECLARE
  role_name text;
BEGIN
  SELECT role INTO role_name FROM profiles WHERE id = user_id;
  RETURN role_name = 'ADMIN';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles: Users can read and update their own, Admins can do all
CREATE POLICY "Users can read own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can manage all profiles" ON profiles FOR ALL USING (is_admin(auth.uid()));

-- Categories: Public read, Admin write
CREATE POLICY "Public can read active categories" ON categories FOR SELECT USING (is_active = true OR is_admin(auth.uid()));
CREATE POLICY "Admins can manage categories" ON categories FOR ALL USING (is_admin(auth.uid()));

-- Collections: Public read, Admin write
CREATE POLICY "Public can read active collections" ON collections FOR SELECT USING (is_active = true OR is_admin(auth.uid()));
CREATE POLICY "Admins can manage collections" ON collections FOR ALL USING (is_admin(auth.uid()));

-- Products: Public read published, Admin write
CREATE POLICY "Public can read published products" ON products FOR SELECT USING (is_published = true OR is_admin(auth.uid()));
CREATE POLICY "Admins can manage products" ON products FOR ALL USING (is_admin(auth.uid()));

-- Collection Products: Public read, Admin write
CREATE POLICY "Public can read collection products" ON collection_products FOR SELECT USING (true);
CREATE POLICY "Admins can manage collection products" ON collection_products FOR ALL USING (is_admin(auth.uid()));

-- Product Images: Public read, Admin write
CREATE POLICY "Public can read product images" ON product_images FOR SELECT USING (true);
CREATE POLICY "Admins can manage product images" ON product_images FOR ALL USING (is_admin(auth.uid()));

-- Product Variants: Public read, Admin write
CREATE POLICY "Public can read product variants" ON product_variants FOR SELECT USING (true);
CREATE POLICY "Admins can manage product variants" ON product_variants FOR ALL USING (is_admin(auth.uid()));

-- Coupons: Public can read, Admin write
CREATE POLICY "Public can read coupons" ON coupons FOR SELECT USING (is_active = true OR is_admin(auth.uid()));
CREATE POLICY "Admins can manage coupons" ON coupons FOR ALL USING (is_admin(auth.uid()));

-- Orders: Users can read own, Admin write
CREATE POLICY "Users can read own orders" ON orders FOR SELECT USING (auth.uid() = user_id OR is_admin(auth.uid()));
CREATE POLICY "Users can insert own orders" ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can update orders" ON orders FOR UPDATE USING (is_admin(auth.uid()));
CREATE POLICY "Admins can delete orders" ON orders FOR DELETE USING (is_admin(auth.uid()));

-- Order Items: Users can read own via orders, Admin write
CREATE POLICY "Users can read own order items" ON order_items FOR SELECT USING (EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()) OR is_admin(auth.uid()));
CREATE POLICY "Users can insert own order items" ON order_items FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()));
CREATE POLICY "Admins can manage order items" ON order_items FOR ALL USING (is_admin(auth.uid()));

-- Addresses: Users manage own, Admin read all
CREATE POLICY "Users can manage own addresses" ON addresses FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Admins can read all addresses" ON addresses FOR SELECT USING (is_admin(auth.uid()));

-- Wishlists: Users manage own
CREATE POLICY "Users can manage own wishlists" ON wishlists FOR ALL USING (auth.uid() = user_id);

-- Cart Items: Users manage own
CREATE POLICY "Users can manage own cart items" ON cart_items FOR ALL USING (auth.uid() = user_id);

-- Reviews: Public read approved, Users manage own, Admin manage all
CREATE POLICY "Public can read approved reviews" ON reviews FOR SELECT USING (is_approved = true OR auth.uid() = user_id OR is_admin(auth.uid()));
CREATE POLICY "Users can insert own reviews" ON reviews FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own reviews" ON reviews FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own reviews" ON reviews FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage reviews" ON reviews FOR ALL USING (is_admin(auth.uid()));

-- Homepage Content: Public read, Admin write
CREATE POLICY "Public can read homepage content" ON homepage_content FOR SELECT USING (true);
CREATE POLICY "Admins can manage homepage content" ON homepage_content FOR ALL USING (is_admin(auth.uid()));

-- Store Settings: Public read, Admin write
CREATE POLICY "Public can read store settings" ON store_settings FOR SELECT USING (true);
CREATE POLICY "Admins can manage store settings" ON store_settings FOR ALL USING (is_admin(auth.uid()));

-- Trigger to create a profile automatically when a user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, first_name, last_name, role)
  VALUES (
    new.id, 
    new.email, 
    new.raw_user_meta_data->>'first_name', 
    new.raw_user_meta_data->>'last_name',
    COALESCE(new.raw_user_meta_data->>'role', 'CUSTOMER')
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
