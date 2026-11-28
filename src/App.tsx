import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Product, 
  CartItem, 
  Order, 
  CustomerUser, 
  ProductCategory, 
  CategoryItem, 
  CatalogSettings, 
  StoreSettings,
  CartToastInfo,
  AppliedDiscount 
} from './types';
import { INITIAL_PRODUCTS, STORAGE_KEYS } from './data/products';
import { api, getAuthToken, setAuthToken, getCustomerAuthToken, setCustomerAuthToken } from './services/api';
import { FogBackground } from './components/FogBackground';
import { Navbar } from './components/Navbar';
import { HomeHeroCarousel } from './components/HomeHeroCarousel';
import { GenderSplitGallery } from './components/GenderSplitGallery';
import { CategoryStoryCircles } from './components/CategoryStoryCircles';
import { TrendingTabsShowcase } from './components/TrendingTabsShowcase';
import { PromoFeatureBanners } from './components/PromoFeatureBanners';
import { TestimonialsCarousel } from './components/TestimonialsCarousel';
import { TrustPillarsBar } from './components/TrustPillarsBar';
import { CommunityLookbook } from './components/CommunityLookbook';
import { NewsletterSection } from './components/NewsletterSection';
import { MarqueeTicker } from './components/MarqueeTicker';
import { ProductRail } from './components/ProductRail';
import { ProductDetailPage } from './components/ProductDetailPage';
import { ProductQuickViewModal } from './components/ProductQuickViewModal';
import { CollectionPage } from './components/CollectionPage';
import { OrderTrackingPage } from './components/OrderTrackingPage';
import { WishlistDrawer } from './components/WishlistDrawer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { SizeGuideModal } from './components/SizeGuideModal';
import { CartDrawer } from './components/CartDrawer';
import { CartToast } from './components/CartToast';
import { CheckoutModal } from './components/CheckoutModal';
import { AccountModal } from './components/AccountModal';
import { SearchModal } from './components/SearchModal';
import { PolicyModals, PolicyType } from './components/PolicyModals';
import { BrandStory } from './components/BrandStory';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { SectionReveal } from './components/SectionReveal';
import { BackToTopButton } from './components/BackToTopButton';
import { AdminPortal } from './components/admin/AdminPortal';
import { AdminLogin } from './components/admin/AdminLogin';
import { AboutPage } from './components/pages/AboutPage';
import { LookbookPage } from './components/pages/LookbookPage';
import { SizeGuidePage } from './components/pages/SizeGuidePage';
import { ShippingPage } from './components/pages/ShippingPage';
import { ReturnsPage } from './components/pages/ReturnsPage';
import { ContactPage } from './components/pages/ContactPage';
import { FaqPage } from './components/pages/FaqPage';
import { LegalPage } from './components/pages/LegalPage';
import { SearchPage } from './components/pages/SearchPage';
import { WishlistPage } from './components/pages/WishlistPage';
import { CartPage } from './components/pages/CartPage';
import { CheckoutPage } from './components/pages/CheckoutPage';
import { AccountPage, AccountTab } from './components/pages/AccountPage';
import { RailPage } from './components/pages/RailPage';
import { NotFoundPage } from './components/pages/NotFoundPage';

export const App: React.FC = () => {
  // ROUTING STATE: Track full path + search query across all storefront & admin pages
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname);
  const [currentSearch, setCurrentSearch] = useState<string>(() => window.location.search);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => Boolean(getAuthToken()));

  // Listen to browser navigation popstate
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
      setCurrentSearch(window.location.search);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (target: string) => {
    const [pathname, searchPart] = target.split('?');
    const cleanPath = pathname || '/';
    const cleanSearch = searchPart ? `?${searchPart}` : '';
    window.history.pushState({}, '', cleanPath + cleanSearch);
    setCurrentPath(cleanPath);
    setCurrentSearch(cleanSearch);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Check admin session on mount if on admin route
  useEffect(() => {
    if (getAuthToken()) {
      api.getMe()
        .then(() => setIsAdminAuthenticated(true))
        .catch(() => {
          setIsAdminAuthenticated(false);
          setAuthToken(null);
        });
    }

    // Check customer session on mount
    if (getCustomerAuthToken()) {
      api.getCustomerProfile()
        .then((profile) => {
          if (profile) {
            setCurrentUser(profile);
            if (profile.orders && profile.orders.length > 0) {
              setOrders(profile.orders);
            }
          }
        })
        .catch(() => {
          setCustomerAuthToken(null);
          setCurrentUser(null);
        });
    }
  }, []);

  // PERSISTENT PRODUCTS & CATALOG STATE FROM BACKEND
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [catalogSettings, setCatalogSettings] = useState<CatalogSettings | null>(null);
  const [storeSettings, setStoreSettings] = useState<StoreSettings | null>(null);

  // Load public products from backend database
  const fetchPublicData = useCallback(async () => {
    try {
      const [prods, cats, catSettings, sSettings] = await Promise.all([
        api.getProducts(false),
        api.getCategories().catch(() => []),
        api.getCatalogSettings().catch(() => null),
        api.getStoreSettings().catch(() => null)
      ]);
      if (prods && prods.length > 0) setProducts(prods);
      if (cats && cats.length > 0) setCategories(cats);
      if (catSettings) setCatalogSettings(catSettings);
      if (sSettings) setStoreSettings(sSettings);
    } catch (err) {
      console.warn('Backend loading, using local cache:', err);
    }
  }, []);

  useEffect(() => {
    fetchPublicData();
  }, [fetchPublicData]);

  // CART STATE (Stored in localStorage)
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CART);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // WISHLIST STATE (Stored in localStorage + Backend Synced)
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('tsv_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isWishlistOpen, setIsWishlistOpen] = useState<boolean>(false);

  // Load user wishlist from backend if authenticated
  useEffect(() => {
    if (getCustomerAuthToken()) {
      api.getWishlist()
        .then((remoteIds) => {
          if (remoteIds && remoteIds.length > 0) {
            setWishlistIds(prev => Array.from(new Set([...prev, ...remoteIds])));
          }
        })
        .catch(() => {});
    }
  }, []);

  const handleToggleWishlist = async (productId: string) => {
    setWishlistIds((prev) => {
      const next = prev.includes(productId) 
        ? prev.filter(id => id !== productId) 
        : [...prev, productId];
      try {
        localStorage.setItem('tsv_wishlist', JSON.stringify(next));
      } catch {}
      return next;
    });

    if (getCustomerAuthToken()) {
      api.toggleWishlist(productId).catch(() => {});
    }
  };

  const handleRemoveFromWishlist = (productId: string) => {
    handleToggleWishlist(productId);
  };

  // ORDERS STATE (Stored in localStorage)
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // CUSTOMER USER STATE
  const [currentUser, setCurrentUser] = useState<CustomerUser | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USER);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // CATEGORY & NAVIGATION
  const [currentCategory, setCurrentCategory] = useState<ProductCategory>('all');

  // MODALS & DRAWERS VISIBILITY
  const [selectedProductForModal, setSelectedProductForModal] = useState<Product | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activePolicy, setActivePolicy] = useState<PolicyType>(null);
  const [cartToast, setCartToast] = useState<CartToastInfo | null>(null);
  const [appliedDiscount, setAppliedDiscount] = useState<AppliedDiscount | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const triggerCartToast = (info: CartToastInfo) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setCartToast(info);
    toastTimerRef.current = window.setTimeout(() => {
      setCartToast(null);
    }, 4200);
  };

  // Sync cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart]);

  // Sync orders to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch (e) {
      console.error(e);
    }
  }, [orders]);

  // Add item to cart with complete parameter pulling & real-time toast confirmation
  const handleAddToCart = (
    product: Product, 
    size: string, 
    color: string, 
    quantity = 1,
    thumbnail?: string
  ) => {
    const activeThumb = thumbnail || product.frontImage || '';
    const itemTitle = product.name;
    const itemPrice = product.price;

    setCart((prev) => {
      const itemId = `${product.id}-${size}-${color}`;
      const existing = prev.find((item) => item.id === itemId);
      if (existing) {
        return prev.map((item) =>
          item.id === itemId
            ? { 
                ...item, 
                quantity: item.quantity + quantity,
                title: itemTitle,
                price: itemPrice,
                thumbnail: activeThumb
              }
            : item
        );
      } else {
        return [
          ...prev, 
          { 
            id: itemId, 
            product, 
            title: itemTitle,
            price: itemPrice,
            size, 
            color, 
            quantity,
            thumbnail: activeThumb,
            addedAt: Date.now()
          }
        ];
      }
    });

    // Real-time Toast Confirmation
    triggerCartToast({
      id: `${product.id}-${Date.now()}`,
      title: itemTitle,
      price: itemPrice,
      size,
      color,
      thumbnail: activeThumb,
      quantity
    });
  };

  // 1-Click Buy Now
  const handleBuyNow = (
    product: Product, 
    size: string, 
    color: string, 
    quantity = 1,
    thumbnail?: string
  ) => {
    handleAddToCart(product, size, color, quantity, thumbnail);
    navigateTo('/checkout');
  };

  const handleUpdateQuantity = (id: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveFromCart(id);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity: newQty } : item))
    );
  };

  const handleRemoveFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handleOrderCompleted = (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setAppliedDiscount(null);
  };

  const handleLogin = (user: CustomerUser) => {
    setCurrentUser(user);
    if (user.orders && user.orders.length > 0) {
      setOrders(user.orders);
    }
    try {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogout = async () => {
    await api.logoutCustomer();
    setCurrentUser(null);
    localStorage.removeItem(STORAGE_KEYS.USER);
  };

  const scrollToRail = () => {
    if (currentPath !== '/') {
      navigateTo('/');
      setTimeout(() => {
        const el = document.getElementById('catalog-rail');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      return;
    }
    const el = document.getElementById('catalog-rail');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToStory = () => {
    if (currentPath !== '/') {
      navigateTo('/');
      setTimeout(() => {
        const el = document.getElementById('brand-story');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      return;
    }
    const el = document.getElementById('brand-story');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  // ========================================================
  // ROUTE PARSING & ACTIVE ROUTE DETERMINATION
  // ========================================================
  const normalizedPath = currentPath.length > 1 ? currentPath.replace(/\/+$/, '') : currentPath;
  const searchQueryParam = new URLSearchParams(currentSearch).get('q') || '';

  const isAdminRoute = normalizedPath === '/admin' || normalizedPath.startsWith('/admin/');
  const isProductDetailRoute = normalizedPath.startsWith('/products/') || normalizedPath.startsWith('/product/');
  const productSlugFromPath = isProductDetailRoute ? normalizedPath.split('/')[2] : null;

  const isCollectionRoute =
    normalizedPath === '/shop' ||
    normalizedPath.startsWith('/collections') ||
    normalizedPath.startsWith('/collection');
  const collectionSlugFromPath = isCollectionRoute
    ? normalizedPath === '/shop'
      ? 'all'
      : normalizedPath.split('/')[2] || 'all'
    : null;

  const isTrackRoute =
    normalizedPath === '/track' ||
    normalizedPath.startsWith('/orders/track') ||
    normalizedPath.startsWith('/track/');
  const trackIdFromPath = isTrackRoute && normalizedPath.includes('/track/') ? normalizedPath.split('/track/')[1] : '';

  const isSearchRoute = normalizedPath === '/search';
  const isCartRoute = normalizedPath === '/cart' || normalizedPath === '/bag';
  const isCheckoutRoute = normalizedPath === '/checkout';
  const isWishlistRoute = normalizedPath === '/wishlist' || normalizedPath === '/saved';
  const isRailRoute = normalizedPath === '/rail' || normalizedPath === '/3d-rail';
  const isLookbookRoute = ['/lookbook', '/archive', '/editorial'].includes(normalizedPath);
  const isAboutRoute = ['/about', '/about-us', '/philosophy', '/pages/about'].includes(normalizedPath);
  const isSizeGuideRoute = ['/size-guide', '/sizing', '/pages/size-guide'].includes(normalizedPath);
  const isShippingRoute = ['/shipping', '/shipping-policy', '/pages/shipping'].includes(normalizedPath);
  const isReturnsRoute = ['/returns', '/returns-exchanges', '/pages/returns'].includes(normalizedPath);
  const isContactRoute = ['/contact', '/contact-us', '/concierge', '/support', '/pages/contact'].includes(normalizedPath);
  const isFaqRoute = ['/faq', '/faqs', '/help', '/pages/faq'].includes(normalizedPath);
  const isPrivacyRoute = ['/privacy-policy', '/privacy', '/pages/privacy-policy'].includes(normalizedPath);
  const isTermsRoute = ['/terms', '/terms-and-conditions', '/terms-of-service', '/pages/terms'].includes(normalizedPath);
  const isAccountRoute = normalizedPath === '/account' || normalizedPath.startsWith('/account/');
  const accountTabFromPath: AccountTab =
    normalizedPath === '/account/addresses'
      ? 'addresses'
      : normalizedPath === '/account/track'
      ? 'track'
      : normalizedPath === '/account/profile'
      ? 'profile'
      : 'orders';

  // Find active product if on PDP
  const activeProductForPage = productSlugFromPath 
    ? products.find(p => p.slug === productSlugFromPath || p.id === productSlugFromPath)
    : null;

  // ========================================================
  // ADMIN ROUTES RENDERING (/admin and /admin/login)
  // ========================================================
  if (isAdminRoute) {
    if (!isAdminAuthenticated || currentPath === '/admin/login') {
      return (
        <AdminLogin
          onLoginSuccess={() => {
            setIsAdminAuthenticated(true);
            navigateTo('/admin');
          }}
          onNavigateHome={() => navigateTo('/')}
        />
      );
    }

    return (
      <AdminPortal
        onLogout={async () => {
          await api.logout();
          setIsAdminAuthenticated(false);
          navigateTo('/admin/login');
        }}
        onNavigateHome={() => navigateTo('/')}
        onProductsUpdated={fetchPublicData}
      />
    );
  }

  // ========================================================
  // PUBLIC STOREFRONT RENDERING
  // ========================================================
  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="relative min-h-screen w-full max-w-full overflow-x-clip bg-[#050505] text-[#FFFFFF] selection:bg-[#C4151C] selection:text-white pb-16 lg:pb-0">
      
      {/* BACKGROUND ATMOSPHERIC FOG */}
      <FogBackground density="medium" />

      {/* TOP NAVIGATION BAR */}
      <Navbar
        currentPath={normalizedPath}
        cartCount={totalCartCount}
        wishlistCount={wishlistIds.length}
        brandSubtext={storeSettings?.brandSubtext}
        currentUser={currentUser}
        onNavigate={navigateTo}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenAccount={() => navigateTo('/account')}
        onOpenAdmin={() => navigateTo('/admin')}
        onSelectCategory={(cat) => {
          setCurrentCategory(cat);
          navigateTo(`/collections/${cat}`);
        }}
        currentCategory={currentCategory}
        onOpenSearch={() => setIsSearchOpen(true)}
        onNavigateHome={() => navigateTo('/')}
        onNavigateCollections={(cat) => navigateTo(cat ? `/collections/${cat}` : '/collections/all')}
        onNavigateTrack={() => navigateTo('/track')}
        onNavigateStory={() => navigateTo('/about')}
        onNavigateContact={() => navigateTo('/contact')}
      />

      {/* MAIN CONTENT AREA BY ROUTE */}
      <main className="relative z-10">
        
        {/* 1. STANDALONE PRODUCT DETAIL PAGE ROUTE (/products/:slug) */}
        {isProductDetailRoute ? (
          activeProductForPage ? (
            <ProductDetailPage
              product={activeProductForPage}
              allProducts={products}
              categories={categories}
              onBack={() => navigateTo('/collections/all')}
              onNavigateProduct={(slugOrId) => navigateTo(`/products/${slugOrId}`)}
              onNavigateCategory={(cat) => navigateTo(`/collections/${cat}`)}
              onAddToCart={handleAddToCart}
              onBuyNow={handleBuyNow}
              onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
              isInWishlist={wishlistIds.includes(activeProductForPage.id)}
              onToggleWishlist={handleToggleWishlist}
            />
          ) : (
            <NotFoundPage
              missingPath={normalizedPath}
              title="Article Not Found in Archive"
              subtitle="This limited drop may have moved or the URL slug is incorrect. Browse active articles below."
              onNavigate={navigateTo}
            />
          )
        ) : isCollectionRoute ? (
          /* 2. COLLECTION / CATEGORY GRID ROUTE (/collections/:slug) */
          <CollectionPage
            currentCategory={collectionSlugFromPath || currentCategory}
            categories={categories}
            products={products}
            onNavigateHome={() => navigateTo('/')}
            onSelectCategory={(cat) => {
              setCurrentCategory(cat);
              navigateTo(`/collections/${cat}`);
            }}
            onOpenProductDetail={(prod) => navigateTo(`/products/${prod.slug || prod.id}`)}
            onQuickView={(prod) => setQuickViewProduct(prod)}
            onAddToCart={handleAddToCart}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
          />
        ) : isTrackRoute ? (
          /* 3. DEDICATED ORDER TRACKING PAGE ROUTE (/track) */
          <OrderTrackingPage
            onBackToStore={() => navigateTo('/')}
            onNavigate={navigateTo}
            initialOrderNumber={trackIdFromPath}
          />
        ) : isSearchRoute ? (
          /* 4. DEDICATED SEARCH & FILTER PAGE (/search) */
          <SearchPage
            initialQuery={searchQueryParam}
            products={products}
            wishlistIds={wishlistIds}
            onNavigate={navigateTo}
            onQuickView={(prod) => setQuickViewProduct(prod)}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
          />
        ) : isCartRoute ? (
          /* 5. DEDICATED SHOPPING BAG PAGE (/cart) */
          <CartPage
            items={cart}
            allProducts={products}
            appliedDiscount={appliedDiscount}
            wishlistIds={wishlistIds}
            onApplyDiscount={setAppliedDiscount}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveFromCart}
            onAddToCart={handleAddToCart}
            onQuickView={(prod) => setQuickViewProduct(prod)}
            onToggleWishlist={handleToggleWishlist}
            onNavigate={navigateTo}
          />
        ) : isCheckoutRoute ? (
          /* 6. DEDICATED CHECKOUT PAGE (/checkout) */
          <CheckoutPage
            items={cart}
            appliedDiscount={appliedDiscount}
            onOrderCompleted={handleOrderCompleted}
            onNavigate={navigateTo}
          />
        ) : isWishlistRoute ? (
          /* 7. DEDICATED WISHLIST VAULT PAGE (/wishlist) */
          <WishlistPage
            products={products}
            wishlistIds={wishlistIds}
            onNavigate={navigateTo}
            onQuickView={(prod) => setQuickViewProduct(prod)}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
          />
        ) : isAccountRoute ? (
          /* 8. DEDICATED CUSTOMER ACCOUNT VAULT PAGE (/account/*) */
          <AccountPage
            activeTab={accountTabFromPath}
            currentUser={currentUser}
            orders={orders}
            wishlistCount={wishlistIds.length}
            onNavigate={navigateTo}
            onLogin={handleLogin}
            onLogout={handleLogout}
          />
        ) : isRailRoute ? (
          /* 9. DEDICATED 3D ATELIER HANGING RAIL PAGE (/rail) */
          <RailPage
            products={products}
            categories={categories}
            catalogSettings={catalogSettings}
            currentCategory={currentCategory}
            onSelectCategory={setCurrentCategory}
            onAddToCart={handleAddToCart}
            onNavigate={navigateTo}
          />
        ) : isLookbookRoute ? (
          /* 10. DEDICATED LOOKBOOK ARCHIVE PAGE (/lookbook) */
          <LookbookPage onNavigate={navigateTo} />
        ) : isAboutRoute ? (
          /* 11. DEDICATED ABOUT / CRAFT PHILOSOPHY PAGE (/about) */
          <AboutPage onNavigate={navigateTo} />
        ) : isSizeGuideRoute ? (
          /* 12. DEDICATED INTERACTIVE SIZE & FIT MATRIX PAGE (/size-guide) */
          <SizeGuidePage onNavigate={navigateTo} />
        ) : isShippingRoute ? (
          /* 13. DEDICATED SHIPPING & PINCODE PAGE (/shipping) */
          <ShippingPage onNavigate={navigateTo} />
        ) : isReturnsRoute ? (
          /* 14. DEDICATED 7-DAY RETURNS & EXCHANGES PAGE (/returns) */
          <ReturnsPage onNavigate={navigateTo} />
        ) : isContactRoute ? (
          /* 15. DEDICATED CONTACT & CONCIERGE PAGE (/contact) */
          <ContactPage onNavigate={navigateTo} />
        ) : isFaqRoute ? (
          /* 16. DEDICATED HELP & FAQS PAGE (/faq) */
          <FaqPage onNavigate={navigateTo} />
        ) : isPrivacyRoute ? (
          /* 17. DEDICATED PRIVACY POLICY PAGE (/privacy-policy) */
          <LegalPage mode="privacy" onNavigate={navigateTo} />
        ) : isTermsRoute ? (
          /* 18. DEDICATED TERMS & CONDITIONS PAGE (/terms) */
          <LegalPage mode="terms" onNavigate={navigateTo} />
        ) : normalizedPath === '/' ? (
          /* 19. HOMEPAGE STOREFRONT (/) IN BONKERS CORNER ARCHITECTURE */
          <>
            {/* 1. EDITORIAL HERO SLIDER CAROUSEL */}
            <HomeHeroCarousel
              heroHeadline={storeSettings?.heroHeadline}
              heroDescription={storeSettings?.heroDescription}
              onShopOversized={() => navigateTo('/collections/oversized-tees')}
              onShopHoodies={() => navigateTo('/collections/hoodies')}
              onShopAll={() => navigateTo('/collections/all')}
              onScrollToRail={scrollToRail}
            />

            {/* 2. BONKERS CORNER DUAL FULL-WIDTH SPLIT GALLERY (SHOP MENS / SHOP WOMENS) */}
            <GenderSplitGallery
              onShopMens={() => navigateTo('/collections/mens')}
              onShopWomens={() => navigateTo('/collections/womens')}
            />

            {/* 3. CATEGORY STORY CIRCLES ("Shop By Category") */}
            <CategoryStoryCircles
              currentCategory={currentCategory}
              onSelectCategory={(cat) => navigateTo(`/collections/${cat}`)}
            />

            {/* 4. COLLECTION ROW 1: "NEW IN" WITH INTERACTIVE TABS */}
            <SectionReveal>
              <TrendingTabsShowcase
                products={products}
                title="New In"
                subtitle="Upgrade your closet with everything heavyweight and new"
                ctaLabel="Shop New Arrivals"
                defaultFilter="new"
                showTabs={true}
                onOpenProductDetail={(prod) => navigateTo(`/products/${prod.slug || prod.id}`)}
                onQuickView={(prod) => setQuickViewProduct(prod)}
                onAddToCart={handleAddToCart}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
                onViewAll={() => navigateTo('/collections/new-arrivals')}
              />
            </SectionReveal>

            {/* 5. SPLIT CAPSULE PROMOTIONAL BANNERS */}
            <SectionReveal>
              <PromoFeatureBanners
                onShopOversized={() => navigateTo('/collections/oversized-tees')}
                onShopHoodies={() => navigateTo('/collections/hoodies')}
              />
            </SectionReveal>

            {/* 6. COLLECTION ROW 2: "BEST SELLERS" (BONKERS CORNER FEATURED ROW) */}
            <SectionReveal>
              <TrendingTabsShowcase
                products={products}
                title="Best Sellers"
                subtitle="Signature 280–420 GSM streetwear loved across India"
                ctaLabel="Shop Best Sellers"
                defaultFilter="bestsellers"
                showTabs={false}
                onOpenProductDetail={(prod) => navigateTo(`/products/${prod.slug || prod.id}`)}
                onQuickView={(prod) => setQuickViewProduct(prod)}
                onAddToCart={handleAddToCart}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
                onViewAll={() => navigateTo('/collections/best-sellers')}
              />
            </SectionReveal>

            {/* 7. SIGNATURE 3D ATELIER CLOTHING RAIL */}
            <SectionReveal>
              <ProductRail
                products={products}
                categories={categories}
                catalogSettings={catalogSettings}
                currentCategory={currentCategory}
                onSelectCategory={setCurrentCategory}
                onOpenProductDetail={(prod) => navigateTo(`/products/${prod.slug || prod.id}`)}
                onAddToCart={handleAddToCart}
              />
            </SectionReveal>

            {/* 8. CUSTOMER TESTIMONIALS CAROUSEL (BONKERS CORNER STYLE) */}
            <SectionReveal>
              <TestimonialsCarousel
                onOpenProduct={(slugOrId) => navigateTo(`/products/${slugOrId}`)}
              />
            </SectionReveal>

            {/* 9. 4-PILLAR TRUST BAR */}
            <SectionReveal>
              <TrustPillarsBar />
            </SectionReveal>

            {/* 10. BRAND PHILOSOPHY & CRAFTSMANSHIP */}
            <SectionReveal>
              <BrandStory />
            </SectionReveal>

            {/* 11. INSTAGRAM STREETWEAR COMMUNITY LOOKBOOK */}
            <SectionReveal>
              <CommunityLookbook
                onOpenProduct={(slugOrId) => navigateTo(`/products/${slugOrId}`)}
              />
            </SectionReveal>

            {/* 12. SECRET VAULT NEWSLETTER (10% DISCOUNT CODE) */}
            <SectionReveal>
              <NewsletterSection />
            </SectionReveal>

            {/* 13. STREETWEAR MARQUEE TICKER */}
            <MarqueeTicker className="border-b-0" />
          </>
        ) : (
          /* 20. STYLED 404 FALLBACK FOR UNMATCHED ROUTES */
          <NotFoundPage missingPath={normalizedPath} onNavigate={navigateTo} />
        )}

      </main>

      {/* COMPREHENSIVE FOOTER WITH SEMANTIC DEDICATED PAGE NAVIGATION */}
      <Footer
        onNavigate={navigateTo}
        onOpenPolicy={(pol) => setActivePolicy(pol)}
        onOpenSizeGuide={() => navigateTo('/size-guide')}
        onSelectCategory={(cat) => navigateTo(`/collections/${cat}`)}
        onNavigateTrack={() => navigateTo('/track')}
        onNavigateStory={() => navigateTo('/about')}
        onOpenAdmin={() => navigateTo('/admin')}
      />

      {/* =======================================================
          CUSTOMER MODALS & DRAWERS (ALWAYS ACCESSIBLE)
      ======================================================= */}

      {/* Bonkers Corner Slide-Over Quick View Variant Selector (#Product-Drawer) */}
      <ProductQuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
        onNavigateFullPage={(prod) => navigateTo(`/products/${prod.slug || prod.id}`)}
        onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
        isInWishlist={quickViewProduct ? wishlistIds.includes(quickViewProduct.id) : false}
        onToggleWishlist={handleToggleWishlist}
      />

      {/* Standalone Product Detail Modal (Fallback for quick preview) */}
      <ProductDetailModal
        product={selectedProductForModal}
        onClose={() => setSelectedProductForModal(null)}
        onAddToCart={handleAddToCart}
        onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
      />

      {/* Size Guide Modal */}
      <SizeGuideModal
        isOpen={isSizeGuideOpen}
        onClose={() => setIsSizeGuideOpen(false)}
        onOpenFullPage={() => navigateTo('/size-guide')}
      />

      {/* Real-time Toast Confirmation */}
      <CartToast
        toast={cartToast}
        onClose={() => setCartToast(null)}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Sliding Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        appliedDiscount={appliedDiscount}
        onApplyDiscount={setAppliedDiscount}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveFromCart}
        onProceedToCheckout={() => navigateTo('/checkout')}
        onOpenFullCart={() => navigateTo('/cart')}
      />

      {/* Sliding Saved Vault / Wishlist Drawer */}
      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        products={products}
        wishlistIds={wishlistIds}
        onRemoveFromWishlist={handleRemoveFromWishlist}
        onAddToCart={handleAddToCart}
        onNavigateProduct={(slugOrId) => navigateTo(`/products/${slugOrId}`)}
        onOpenFullWishlist={() => navigateTo('/wishlist')}
      />

      {/* Checkout Modal & Razorpay / UPI */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cart}
        appliedDiscount={appliedDiscount}
        onOrderCompleted={handleOrderCompleted}
      />

      {/* Customer Account & Past Orders */}
      <AccountModal
        isOpen={isAccountOpen}
        onClose={() => setIsAccountOpen(false)}
        currentUser={currentUser}
        onLogin={handleLogin}
        onLogout={handleLogout}
        orders={orders}
      />

      {/* Live Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        products={products}
        onSelectProduct={(p) => navigateTo(`/products/${p.slug || p.id}`)}
        onViewAllResults={(q) => navigateTo(q ? `/search?q=${encodeURIComponent(q)}` : '/search')}
      />

      {/* Legal & Policy Modals */}
      <PolicyModals
        activePolicy={activePolicy}
        onClose={() => setActivePolicy(null)}
      />

      {/* FLOATING BACK-TO-TOP TRIGGER */}
      <BackToTopButton />

      {/* BONKERS CORNER MOBILE THUMB-ZONE BOTTOM NAVIGATION */}
      <MobileBottomNav
        currentPath={normalizedPath}
        cartCount={totalCartCount}
        wishlistCount={wishlistIds.length}
        onNavigateHome={() => navigateTo('/')}
        onNavigateCollections={() => navigateTo('/collections/all')}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenWishlist={() => navigateTo('/wishlist')}
        onOpenCart={() => navigateTo('/cart')}
      />
    </div>
  );
};

export default App;
