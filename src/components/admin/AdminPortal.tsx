import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  PlusCircle, 
  Layers, 
  Sliders, 
  Image as ImageIcon, 
  Settings, 
  LogOut, 
  ExternalLink, 
  Search, 
  Edit3, 
  Trash2, 
  Copy, 
  Eye, 
  EyeOff, 
  Check, 
  AlertCircle, 
  ArrowUp, 
  ArrowDown, 
  Save, 
  ShieldCheck, 
  ChevronRight,
  RefreshCw,
  Sparkles,
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Calendar,
  CreditCard,
  Truck,
  User,
  Phone,
  Mail,
  MapPin,
  Printer,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
  Filter,
  BarChart3,
  X,
  Tag,
  Users,
  Star as StarIcon
} from 'lucide-react';
import { 
  Product, 
  CategoryItem, 
  CatalogSettings, 
  StoreSettings, 
  ImageLibraryItem,
  Order,
  OrderAnalytics
} from '../../types';
import { api } from '../../services/api';
import { ProductImageUploader } from './ProductImageUploader';
import { AdminCouponsTab } from './AdminCouponsTab';
import { AdminCustomersTab } from './AdminCustomersTab';
import { AdminReviewsTab } from './AdminReviewsTab';
import { AdminInvoiceModal } from './AdminInvoiceModal';
import { AdminAuditLogsTab } from './AdminAuditLogsTab';
import { isProductOutOfStock } from '../../utils/inventory';

interface AdminPortalProps {
  onLogout: () => void;
  onNavigateHome: () => void;
  onProductsUpdated?: () => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({
  onLogout,
  onNavigateHome,
  onProductsUpdated
}) => {
  // Navigation Section
  const [activeTab, setActiveTab] = useState<
    'overview' | 'orders' | 'products' | 'add_product' | 'categories' | 'appearance' | 'images' | 'coupons' | 'customers' | 'reviews' | 'audit' | 'settings'
  >('overview');
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  // Data states
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [catalogSettings, setCatalogSettings] = useState<CatalogSettings | null>(null);
  const [storeSettings, setStoreSettings] = useState<StoreSettings | null>(null);
  const [imageLibrary, setImageLibrary] = useState<ImageLibraryItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderAnalytics, setOrderAnalytics] = useState<OrderAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionToast, setActionToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Orders State & Filters
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderFilterStatus, setOrderFilterStatus] = useState<string>('all');
  const [orderDateFilter, setOrderDateFilter] = useState<string>('all');
  const [orderSearchQuery, setOrderSearchQuery] = useState<string>('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [editingTrackingNumber, setEditingTrackingNumber] = useState('');

  // Product Filter & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'in_stock' | 'out_of_stock' | 'low_stock' | 'size_blocked'>('all');

  // Category editing
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingCategoryName, setEditingCategoryName] = useState('');
  const [uploadingRepoImage, setUploadingRepoImage] = useState(false);

  // Product Editing / Creation State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [productFormMessage, setProductFormMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#1C1C1E');

  // Appearance notification
  const [appearanceSaved, setAppearanceSaved] = useState(false);

  // Settings form state
  const [currPassword, setCurrPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [settingsMessage, setSettingsMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const notifyAdmin = (type: 'success' | 'error', text: string) => {
    setActionToast({ type, text });
    window.setTimeout(() => setActionToast(null), 3200);
  };

  // Load all initial data reliably using Promise.allSettled so one endpoint issue never blocks others
  const loadData = async () => {
    try {
      setIsLoading(true);
      setLoadError(null);
      const [prodsRes, catsRes, catSetRes, storeSetRes, imgsRes, ordsRes, analyticsRes] = await Promise.allSettled([
        api.getProducts(true),
        api.getCategories(),
        api.getCatalogSettings(),
        api.getStoreSettings(),
        api.getImageLibrary(),
        api.getOrders(),
        api.getOrderAnalytics()
      ]);

      const failures: string[] = [];
      if (prodsRes.status === 'fulfilled' && Array.isArray(prodsRes.value)) setProducts(prodsRes.value);
      else failures.push('products');

      if (catsRes.status === 'fulfilled' && Array.isArray(catsRes.value)) setCategories(catsRes.value);
      else failures.push('categories');

      if (catSetRes.status === 'fulfilled' && catSetRes.value) setCatalogSettings(catSetRes.value);
      if (storeSetRes.status === 'fulfilled' && storeSetRes.value) setStoreSettings(storeSetRes.value);
      if (imgsRes.status === 'fulfilled' && Array.isArray(imgsRes.value)) setImageLibrary(imgsRes.value);
      if (ordsRes.status === 'fulfilled' && Array.isArray(ordsRes.value)) setOrders(ordsRes.value);
      else if (ordsRes.status === 'rejected') failures.push('orders');

      if (analyticsRes.status === 'fulfilled' && analyticsRes.value) setOrderAnalytics(analyticsRes.value);

      if (failures.length > 0) {
        setLoadError(`Partial load warning (${failures.join(', ')}). Check backend status or click Refresh.`);
      }
    } catch (err: any) {
      setLoadError(err.message || 'Unable to connect to store database.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    status: string,
    trackingNumber?: string,
    paymentStatus?: string
  ) => {
    try {
      setIsUpdatingStatus(true);
      const updated = await api.updateOrderStatus(orderId, {
        orderStatus: status,
        ...(paymentStatus !== undefined ? { paymentStatus } : {}),
        ...(trackingNumber !== undefined ? { trackingNumber } : {})
      });
      setOrders(prev => prev.map(o => o.id === orderId ? updated : o));
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder(updated);
      }
      api.getOrderAnalytics().then(an => setOrderAnalytics(an)).catch(() => {});
      notifyAdmin('success', `Order ${updated.orderNumber} updated.`);
    } catch (err: any) {
      notifyAdmin('error', err.message || 'Failed to update order status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleDeleteOrder = async (orderId: string, orderNum: string) => {
    if (!confirm(`Permanently delete order "${orderNum}"?`)) return;
    try {
      await api.deleteOrder(orderId);
      setOrders(prev => prev.filter(o => o.id !== orderId));
      setSelectedOrder(null);
      api.getOrderAnalytics().then(an => setOrderAnalytics(an)).catch(() => {});
      notifyAdmin('success', `Order ${orderNum} deleted.`);
    } catch (err: any) {
      notifyAdmin('error', err.message || 'Failed to delete order.');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle start adding a new product
  const handleStartAdd = () => {
    const emptyProduct: Product = {
      id: `TSV-${Math.floor(100 + Math.random() * 900)}`,
      name: '',
      slug: '',
      category: categories[1]?.slug || 'oversized-tees',
      categoryName: categories[1]?.name || 'Oversized T-Shirts',
      price: 2499,
      compareAtPrice: 3199,
      isNew: true,
      isFeatured: true,
      isPublished: true,
      isOutOfStock: false,
      outOfStockSizes: [],
      sizeStock: {},
      status: 'published',
      stock: 25,
      description: 'Crafted from ultra-heavyweight combed cotton with dropped shoulders and thick collar ribbing.',
      fabric: '100% Combed Heavyweight Cotton (280 GSM)',
      fit: 'Signature Oversized Boxy Streetwear Cut',
      weightGsm: 280,
      care: ['Machine wash cold inside out', 'Hang dry in shade'],
      features: ['280 GSM ultra-heavyweight combed cotton', 'Pre-shrunk fabric', 'Reinforced neck ribbing'],
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: [{ name: 'Vintage Black', hex: '#1C1C1E', tagLabel: 'BLACK' }],
      defaultColor: 'Vintage Black',
      tags: ['Oversized', 'Heavyweight'],
      rating: 5.0,
      reviewsCount: 1,
      imageScale: 100,
      imageFit: 'contain'
    };
    setEditingProduct(emptyProduct);
    setIsEditingExisting(false);
    setProductFormMessage(null);
    setActiveTab('add_product');
  };

  // Handle start editing an existing product
  const handleStartEdit = (prod: Product) => {
    setEditingProduct({
      ...prod,
      outOfStockSizes: prod.outOfStockSizes || [],
      sizeStock: prod.sizeStock || {},
      isOutOfStock: Boolean(prod.isOutOfStock)
    });
    setIsEditingExisting(true);
    setProductFormMessage(null);
    setActiveTab('add_product');
  };

  // Toggle Whole-Product Out-of-Stock right from table
  const handleToggleOutOfStock = async (prod: Product) => {
    const nextOos = !prod.isOutOfStock;
    try {
      const updated = await api.updateProduct(prod.id, {
        isOutOfStock: nextOos,
        ...( !nextOos && (prod.stock ?? 0) <= 0 ? { stock: 10 } : {} )
      });
      setProducts(prev => prev.map(p => p.id === prod.id ? updated : p));
      if (onProductsUpdated) onProductsUpdated();
      notifyAdmin(
        'success',
        nextOos
          ? `"${prod.name}" marked OUT OF STOCK across the storefront.`
          : `"${prod.name}" restored IN STOCK on storefront.`
      );
    } catch (err: any) {
      notifyAdmin('error', err.message || 'Failed to toggle stock status.');
    }
  };

  // Toggle Specific Size Out-of-Stock / Blocked for Customers right from table
  const handleToggleSizeBlocked = async (prod: Product, size: string) => {
    const currentBlocked = prod.outOfStockSizes || [];
    const isBlockedNow = currentBlocked.includes(size);
    const nextBlocked = isBlockedNow
      ? currentBlocked.filter(s => s !== size)
      : [...currentBlocked, size];

    try {
      const updated = await api.updateProduct(prod.id, { outOfStockSizes: nextBlocked });
      setProducts(prev => prev.map(p => p.id === prod.id ? updated : p));
      if (onProductsUpdated) onProductsUpdated();
      notifyAdmin(
        'success',
        isBlockedNow
          ? `Size ${size} unblocked for "${prod.name}".`
          : `Size ${size} blocked (Out of Stock) on website for "${prod.name}".`
      );
    } catch (err: any) {
      notifyAdmin('error', err.message || 'Failed to update size availability.');
    }
  };

  // Quick Stock +/- adjustment right from Products table
  const handleQuickStockDelta = async (prod: Product, delta: number) => {
    const nextStock = Math.max(0, (prod.stock ?? 0) + delta);
    try {
      const updated = await api.updateProduct(prod.id, {
        stock: nextStock,
        ...(nextStock === 0 ? { isOutOfStock: true } : { isOutOfStock: false })
      });
      setProducts(prev => prev.map(p => p.id === prod.id ? updated : p));
      if (onProductsUpdated) onProductsUpdated();
    } catch (err: any) {
      notifyAdmin('error', err.message || 'Failed to update inventory count.');
    }
  };

  const downloadCsv = (filename: string, rows: string[][]) => {
    const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportCatalogCsv = () => {
    downloadCsv('soulvastra-catalog.csv', [
      ['SKU', 'Name', 'Category', 'Price (INR)', 'Stock', 'Out Of Stock', 'Blocked Sizes', 'Status'],
      ...products.map(p => [
        p.id,
        p.name,
        p.categoryName,
        String(p.price),
        String(p.stock),
        p.isOutOfStock ? 'YES' : 'NO',
        (p.outOfStockSizes || []).join(' '),
        p.isPublished ? 'Published' : 'Draft'
      ])
    ]);
    notifyAdmin('success', 'Catalog CSV downloaded.');
  };

  const exportOrdersCsv = () => {
    downloadCsv('soulvastra-orders.csv', [
      ['Order #', 'Date', 'Customer', 'Phone', 'City', 'Total (INR)', 'Payment', 'Status'],
      ...filteredOrders.map(o => [
        o.orderNumber,
        o.createdAt,
        o.customer.fullName,
        o.customer.phone,
        o.customer.city,
        String(o.total),
        `${o.paymentMethod} (${o.paymentStatus})`,
        o.orderStatus
      ])
    ]);
    notifyAdmin('success', 'Orders CSV downloaded.');
  };

  // Duplicate a product
  const handleDuplicateProduct = async (prod: Product) => {
    try {
      const duplicated: Partial<Product> = {
        ...prod,
        id: `TSV-${Math.floor(100 + Math.random() * 900)}`,
        name: `${prod.name} (COPY)`,
        status: 'draft',
        isPublished: false
      };
      await api.createProduct(duplicated);
      await loadData();
      if (onProductsUpdated) onProductsUpdated();
    } catch (err: any) {
      alert(err.message || 'Failed to duplicate product');
    }
  };

  // Save product (create or update)
  const handleSaveProduct = async (status: 'published' | 'draft') => {
    if (!editingProduct) return;
    setProductFormMessage(null);

    if (!editingProduct.name.trim()) {
      setProductFormMessage({ type: 'error', text: 'Product name is required.' });
      return;
    }
    if (!editingProduct.price || editingProduct.price <= 0) {
      setProductFormMessage({ type: 'error', text: 'Valid price in INR is required.' });
      return;
    }

    const payload = {
      ...editingProduct,
      status,
      isPublished: status === 'published'
    };

    try {
      if (isEditingExisting) {
        await api.updateProduct(payload.id, payload);
        setProductFormMessage({ type: 'success', text: `Product "${payload.name}" updated successfully.` });
      } else {
        await api.createProduct(payload);
        setProductFormMessage({ type: 'success', text: `Product "${payload.name}" published to catalog.` });
      }

      await loadData();
      if (onProductsUpdated) onProductsUpdated();
      setTimeout(() => {
        setActiveTab('products');
        setEditingProduct(null);
      }, 1200);
    } catch (err: any) {
      setProductFormMessage({ type: 'error', text: err.message || 'Failed to save product.' });
    }
  };

  // Delete product with confirmation
  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to permanently delete "${name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await api.deleteProduct(id);
      await loadData();
      if (onProductsUpdated) onProductsUpdated();
    } catch (err: any) {
      alert(err.message || 'Failed to delete product');
    }
  };

  // Toggle quick publish
  const handleTogglePublish = async (prod: Product) => {
    try {
      const newStatus = prod.isPublished ? 'draft' : 'published';
      await api.updateProduct(prod.id, {
        isPublished: !prod.isPublished,
        status: newStatus
      });
      await loadData();
      if (onProductsUpdated) onProductsUpdated();
    } catch (err: any) {
      alert(err.message || 'Failed to update status');
    }
  };

  // Move product position along the rail
  const moveProductOrder = async (index: number, direction: 'up' | 'down') => {
    if (!catalogSettings) return;
    const currentOrder = [...(catalogSettings.productOrder || products.map(p => p.id))];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;

    if (targetIdx < 0 || targetIdx >= currentOrder.length) return;

    const temp = currentOrder[index];
    currentOrder[index] = currentOrder[targetIdx];
    currentOrder[targetIdx] = temp;

    setCatalogSettings({ ...catalogSettings, productOrder: currentOrder });

    try {
      await api.reorderProducts(currentOrder);
      await loadData();
      if (onProductsUpdated) onProductsUpdated();
    } catch (err: any) {
      console.error('Error reordering rail:', err);
    }
  };

  // Filtered products list
  const filteredProducts = products.filter((p) => {
    const matchesSearch = 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.categoryName?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;

    const matchesStatus = 
      statusFilter === 'all' || 
      (statusFilter === 'published' && p.isPublished) ||
      (statusFilter === 'draft' && !p.isPublished);

    const isOos = isProductOutOfStock(p);
    const hasSizeBlocked = (p.outOfStockSizes?.length || 0) > 0;
    const matchesStock =
      stockFilter === 'all' ||
      (stockFilter === 'out_of_stock' && isOos) ||
      (stockFilter === 'in_stock' && !isOos) ||
      (stockFilter === 'low_stock' && !isOos && (p.stock ?? 0) < 10) ||
      (stockFilter === 'size_blocked' && hasSizeBlocked);

    return matchesSearch && matchesCategory && matchesStatus && matchesStock;
  });

  // Filtered orders list
  const filteredOrders = orders.filter((o) => {
    // Status filter
    if (orderFilterStatus !== 'all' && o.orderStatus !== orderFilterStatus) {
      return false;
    }
    // Date filter
    if (orderDateFilter !== 'all') {
      const orderDate = new Date(o.createdAt);
      const now = new Date();
      if (orderDateFilter === 'today') {
        const todayStr = now.toISOString().split('T')[0];
        const ordStr = orderDate.toISOString().split('T')[0];
        if (ordStr !== todayStr) return false;
      } else if (orderDateFilter === 'last7') {
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        if (orderDate < sevenDaysAgo) return false;
      } else if (orderDateFilter === 'last30') {
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        if (orderDate < thirtyDaysAgo) return false;
      }
    }
    // Search query
    if (orderSearchQuery.trim()) {
      const q = orderSearchQuery.toLowerCase();
      const matchNumber = o.orderNumber?.toLowerCase().includes(q);
      const matchCustomer = o.customer?.fullName?.toLowerCase().includes(q);
      const matchPhone = o.customer?.phone?.includes(q);
      const matchCity = o.customer?.city?.toLowerCase().includes(q);
      const matchItems = o.items?.some(it => it.title?.toLowerCase().includes(q));
      if (!matchNumber && !matchCustomer && !matchPhone && !matchCity && !matchItems) return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#070707] text-[#FFFFFF] flex flex-col antialiased selection:bg-[#C4151C] selection:text-white">
      
      {/* ========================================================
          TOP NAVIGATION BAR
      ======================================================== */}
      <header className="h-16 bg-[#0B0B0B] border-b border-[#222222] px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setActiveTab('overview')} 
            className="flex items-center gap-2.5 focus:outline-none"
          >
            <div className="w-8 h-8 flex items-center justify-center">
              <svg viewBox="0 0 40 40" className="w-8 h-8">
                <circle cx="20" cy="20" r="18" fill="#141414" stroke="#333" strokeWidth="1" />
                <path d="M12 11 L20 31 L28 11" fill="none" stroke="#C4151C" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                <line x1="16" y1="18" x2="24" y2="18" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
            <div className="flex flex-col text-left">
              <span className="font-editorial text-base sm:text-lg font-bold tracking-[0.2em] text-white">
                THE SOUL <span className="text-[#C4151C]">V</span>ASTRA
              </span>
              <span className="text-[9px] font-mono tracking-widest text-[#888888] uppercase -mt-0.5">
                Admin Control Center
              </span>
            </div>
          </button>
        </div>

        <div className="flex items-center space-x-3 sm:space-x-4">
          <button
            onClick={onNavigateHome}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono tracking-wider text-gray-300 hover:text-white bg-[#141414] hover:bg-[#1E1E1E] border border-[#2E2E2E] rounded transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#C4151C]" />
            <span>VIEW PUBLIC STORE</span>
          </button>

          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono tracking-wider text-red-400 hover:text-white bg-red-950/20 hover:bg-red-900/40 border border-red-800/40 rounded transition-colors"
            title="Log out of admin"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">LOGOUT</span>
          </button>
        </div>
      </header>

      {/* ========================================================
          MAIN LAYOUT: SIDEBAR + CONTENT AREA
      ======================================================== */}
      <div className="flex-1 flex flex-col md:flex-row">
        
        {/* SIDEBAR NAVIGATION */}
        <aside className="w-full md:w-64 bg-[#0A0A0A] border-r border-[#1F1F1F] p-4 flex flex-row md:flex-col justify-between overflow-x-auto md:overflow-visible">
          <nav className="flex flex-row md:flex-col gap-1 w-full text-xs font-mono tracking-wider">
            
            <button
              onClick={() => setActiveTab('overview')}
              className={`flex items-center gap-3 px-3 py-2.5 rounded transition-colors text-left whitespace-nowrap ${
                activeTab === 'overview'
                  ? 'bg-[#1C1C1C] text-white font-bold border-l-2 border-[#C4151C]'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 text-[#C4151C]" />
              <span>OVERVIEW</span>
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`flex items-center justify-between px-3 py-2.5 rounded transition-colors text-left whitespace-nowrap ${
                activeTab === 'orders'
                  ? 'bg-[#1C1C1C] text-white font-bold border-l-2 border-[#C4151C]'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-4 h-4 text-[#C4151C]" />
                <span>ORDERS &amp; SALES</span>
              </div>
              <span className="text-[10px] bg-[#C4151C]/20 text-[#FF4D4D] border border-[#C4151C]/40 px-1.5 py-0.5 rounded font-mono font-bold">
                {orders.length}
              </span>
            </button>

            <button
              onClick={() => {
                setActiveTab('products');
                setEditingProduct(null);
              }}
              className={`flex items-center justify-between px-3 py-2.5 rounded transition-colors text-left whitespace-nowrap ${
                activeTab === 'products'
                  ? 'bg-[#1C1C1C] text-white font-bold border-l-2 border-[#C4151C]'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-3">
                <Package className="w-4 h-4 text-[#C4151C]" />
                <span>PRODUCTS</span>
              </div>
              <span className="text-[10px] bg-[#181818] border border-[#303030] px-1.5 py-0.5 rounded text-gray-300">
                {products.length}
              </span>
            </button>

            <button
              onClick={handleStartAdd}
              className={`flex items-center gap-3 px-3 py-2.5 rounded transition-colors text-left whitespace-nowrap ${
                activeTab === 'add_product'
                  ? 'bg-[#1C1C1C] text-white font-bold border-l-2 border-[#C4151C]'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <PlusCircle className="w-4 h-4 text-[#C4151C]" />
              <span>ADD ARTICLE</span>
            </button>

            <button
              onClick={() => setActiveTab('categories')}
              className={`flex items-center gap-3 px-3 py-2.5 rounded transition-colors text-left whitespace-nowrap ${
                activeTab === 'categories'
                  ? 'bg-[#1C1C1C] text-white font-bold border-l-2 border-[#C4151C]'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Layers className="w-4 h-4 text-[#C4151C]" />
              <span>CATEGORIES</span>
            </button>

            <button
              onClick={() => setActiveTab('appearance')}
              className={`flex items-center gap-3 px-3 py-2.5 rounded transition-colors text-left whitespace-nowrap ${
                activeTab === 'appearance'
                  ? 'bg-[#1C1C1C] text-white font-bold border-l-2 border-[#C4151C]'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Sliders className="w-4 h-4 text-[#C4151C]" />
              <span>CATALOG RAIL</span>
            </button>

            <button
              onClick={() => setActiveTab('images')}
              className={`flex items-center gap-3 px-3 py-2.5 rounded transition-colors text-left whitespace-nowrap ${
                activeTab === 'images'
                  ? 'bg-[#1C1C1C] text-white font-bold border-l-2 border-[#C4151C]'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <ImageIcon className="w-4 h-4 text-[#C4151C]" />
              <span>IMAGE REPOSITORY</span>
            </button>

            <button
              onClick={() => setActiveTab('coupons')}
              className={`flex items-center gap-3 px-3 py-2.5 rounded transition-colors text-left whitespace-nowrap ${
                activeTab === 'coupons'
                  ? 'bg-[#1C1C1C] text-white font-bold border-l-2 border-[#C4151C]'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Tag className="w-4 h-4 text-[#C4151C]" />
              <span>COUPONS &amp; PROMOS</span>
            </button>

            <button
              onClick={() => setActiveTab('customers')}
              className={`flex items-center gap-3 px-3 py-2.5 rounded transition-colors text-left whitespace-nowrap ${
                activeTab === 'customers'
                  ? 'bg-[#1C1C1C] text-white font-bold border-l-2 border-[#C4151C]'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Users className="w-4 h-4 text-[#C4151C]" />
              <span>CUSTOMERS (CRM)</span>
            </button>

            <button
              onClick={() => setActiveTab('reviews')}
              className={`flex items-center gap-3 px-3 py-2.5 rounded transition-colors text-left whitespace-nowrap ${
                activeTab === 'reviews'
                  ? 'bg-[#1C1C1C] text-white font-bold border-l-2 border-[#C4151C]'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <StarIcon className="w-4 h-4 text-[#C4151C]" />
              <span>REVIEWS &amp; UGC</span>
            </button>

            <button
              onClick={() => setActiveTab('audit')}
              className={`flex items-center gap-3 px-3 py-2.5 rounded transition-colors text-left whitespace-nowrap ${
                activeTab === 'audit'
                  ? 'bg-[#1C1C1C] text-white font-bold border-l-2 border-[#C4151C]'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-[#C4151C]" />
              <span>AUDIT LOGS</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-3 px-3 py-2.5 rounded transition-colors text-left whitespace-nowrap ${
                activeTab === 'settings'
                  ? 'bg-[#1C1C1C] text-white font-bold border-l-2 border-[#C4151C]'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Settings className="w-4 h-4 text-[#C4151C]" />
              <span>STORE SETTINGS</span>
            </button>
          </nav>
        </aside>

        {/* CONTENT AREA */}
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto space-y-4">
          {loadError && (
            <div className="max-w-6xl p-3 bg-amber-950/40 border border-amber-700/60 rounded-lg text-xs font-mono text-amber-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{loadError}</span>
              </div>
              <button
                type="button"
                onClick={loadData}
                className="px-3 py-1 bg-amber-900/50 hover:bg-amber-800/70 rounded text-white font-bold uppercase text-[10px]"
              >
                Retry
              </button>
            </div>
          )}

          {actionToast && (
            <div className={`max-w-6xl p-3 rounded-lg text-xs font-mono flex items-center justify-between gap-2 animate-fadeIn ${
              actionToast.type === 'success'
                ? 'bg-emerald-950/50 border border-emerald-700/60 text-emerald-300'
                : 'bg-red-950/50 border border-red-700/60 text-red-300'
            }`}>
              <div className="flex items-center gap-2">
                {actionToast.type === 'success' ? <Check className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                <span>{actionToast.text}</span>
              </div>
              <button type="button" onClick={() => setActionToast(null)} className="text-gray-400 hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          
          {/* ========================================================
              SECTION 1: OVERVIEW DASHBOARD
          ======================================================== */}
          {activeTab === 'overview' && (
            <div className="space-y-8 max-w-6xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#202020] pb-5">
                <div>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-bold uppercase tracking-tight text-white">
                    Store Overview
                  </h2>
                  <p className="text-xs font-mono text-gray-400 mt-1">
                    Complete brand analytics, daily order velocity, catalog pricing, and photograph management.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('orders')}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#C4151C] hover:bg-[#A31217] text-white font-mono text-xs font-bold rounded transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>VIEW ALL ORDERS ({orders.length})</span>
                </button>
              </div>

              {/* Financial & Order Metric Cards */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="w-4 h-4 text-[#C4151C]" />
                  <span className="text-xs font-mono uppercase tracking-wider text-gray-400 font-bold">
                    Executive Financial &amp; Order KPI
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-[#101010] border border-[#222] p-5 rounded-lg relative overflow-hidden group hover:border-[#333] transition-colors">
                    <div className="flex items-center justify-between text-gray-500 mb-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider">TOTAL ORDERS AMOUNT</span>
                      <DollarSign className="w-4 h-4 text-[#C4151C]" />
                    </div>
                    <div className="text-2xl sm:text-3xl font-mono font-bold text-white mt-1">
                      ₹{orderAnalytics ? orderAnalytics.totalRevenue.toLocaleString('en-IN') : '0'}
                    </div>
                    <div className="text-[10px] font-mono text-green-400 mt-2 flex items-center gap-1">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-400"></span>
                      Gross revenue from fulfilled &amp; active orders
                    </div>
                  </div>

                  <div className="bg-[#101010] border border-[#222] p-5 rounded-lg relative overflow-hidden group hover:border-[#333] transition-colors">
                    <div className="flex items-center justify-between text-gray-500 mb-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider">TOTAL ORDERS COUNT</span>
                      <ShoppingBag className="w-4 h-4 text-[#C4151C]" />
                    </div>
                    <div className="text-2xl sm:text-3xl font-mono font-bold text-white mt-1">
                      {orderAnalytics ? orderAnalytics.totalOrders : orders.length}
                    </div>
                    <div className="text-[10px] font-mono text-gray-400 mt-2">
                      Across all Indian postal circles
                    </div>
                  </div>

                  <div className="bg-[#101010] border border-[#222] p-5 rounded-lg relative overflow-hidden group hover:border-[#333] transition-colors">
                    <div className="flex items-center justify-between text-gray-500 mb-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider">TODAY'S ORDERS VELOCITY</span>
                      <Calendar className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div className="text-2xl sm:text-3xl font-mono font-bold text-emerald-400 mt-1">
                      {orderAnalytics ? orderAnalytics.todayOrdersCount : 0} Orders
                    </div>
                    <div className="text-[10px] font-mono text-gray-400 mt-2">
                      Today's Amount: ₹{orderAnalytics ? orderAnalytics.todayRevenue.toLocaleString('en-IN') : '0'}
                    </div>
                  </div>

                  <div className="bg-[#101010] border border-[#222] p-5 rounded-lg relative overflow-hidden group hover:border-[#333] transition-colors">
                    <div className="flex items-center justify-between text-gray-500 mb-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider">AVG ORDER VALUE (AOV)</span>
                      <BarChart3 className="w-4 h-4 text-[#C4151C]" />
                    </div>
                    <div className="text-2xl sm:text-3xl font-mono font-bold text-white mt-1">
                      ₹{orderAnalytics ? orderAnalytics.averageOrderValue.toLocaleString('en-IN') : '0'}
                    </div>
                    <div className="text-[10px] font-mono text-gray-400 mt-2">
                      Average customer cart size
                    </div>
                  </div>
                </div>
              </div>

              {/* Daily Orders Velocity Chart Preview ("how many orders get in a day") */}
              {orderAnalytics && orderAnalytics.dailyBreakdown && orderAnalytics.dailyBreakdown.length > 0 && (
                <div className="bg-[#0E0E0E] border border-[#222] rounded-xl p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div>
                      <h3 className="font-editorial text-base font-bold uppercase text-white flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-[#C4151C]" />
                        <span>Daily Orders Velocity — How Many Orders Get In A Day</span>
                      </h3>
                      <p className="text-[11px] font-mono text-gray-400 mt-0.5">
                        Historical volume of orders placed per day with gross amount generated.
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-mono text-[#C4151C] hover:underline flex items-center gap-1 self-start sm:self-auto"
                    >
                      <span>Detailed Breakdown &amp; Invoices</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-3 pt-2">
                    {orderAnalytics.dailyBreakdown.slice(0, 5).map((day) => {
                      const maxOrders = Math.max(...orderAnalytics.dailyBreakdown.map(d => d.ordersCount), 1);
                      const percent = Math.min(100, Math.round((day.ordersCount / maxOrders) * 100));
                      const isToday = day.date === new Date().toISOString().split('T')[0];

                      return (
                        <div key={day.date} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-2.5 rounded bg-[#141414] border border-[#222] hover:border-[#333] transition-colors">
                          <div className="w-36 text-xs font-mono text-gray-300 flex items-center gap-1.5 shrink-0">
                            <Calendar className="w-3.5 h-3.5 text-gray-500" />
                            <span className="font-bold">{day.displayDate}</span>
                            {isToday && (
                              <span className="text-[9px] bg-green-950 text-green-400 border border-green-800 px-1 rounded uppercase">
                                Today
                              </span>
                            )}
                          </div>

                          <div className="flex-1 flex items-center gap-3">
                            <div className="flex-1 bg-[#202020] h-3 rounded-full overflow-hidden">
                              <div
                                className="bg-gradient-to-r from-[#8E1015] to-[#C4151C] h-full rounded-full transition-all duration-500"
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                            <div className="w-24 text-right text-xs font-mono font-bold text-white shrink-0">
                              {day.ordersCount} {day.ordersCount === 1 ? 'Order' : 'Orders'}
                            </div>
                          </div>

                          <div className="w-28 text-right text-xs font-mono text-gray-300 font-bold shrink-0">
                            ₹{day.totalRevenue.toLocaleString('en-IN')}
                          </div>

                          <button
                            onClick={() => {
                              setOrderDateFilter(day.date);
                              setActiveTab('orders');
                            }}
                            className="text-[10px] font-mono text-[#C4151C] hover:text-white bg-[#1C1C1C] hover:bg-[#C4151C] border border-[#333] px-2 py-1 rounded transition-colors shrink-0"
                          >
                            View
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Product Catalog Metric Cards */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Package className="w-4 h-4 text-[#C4151C]" />
                  <span className="text-xs font-mono uppercase tracking-wider text-gray-400 font-bold">
                    Catalog Inventory Status
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-[#101010] border border-[#222] p-5 rounded-lg">
                    <span className="text-[10px] font-mono uppercase text-gray-500 tracking-wider">TOTAL ARTICLES</span>
                    <div className="text-2xl sm:text-3xl font-mono font-bold text-white mt-1">{products.length}</div>
                  </div>

                  <div className="bg-[#101010] border border-[#222] p-5 rounded-lg">
                    <span className="text-[10px] font-mono uppercase text-gray-500 tracking-wider">LIVE ON RAIL</span>
                    <div className="text-2xl sm:text-3xl font-mono font-bold text-green-400 mt-1">
                      {products.filter(p => p.isPublished).length}
                    </div>
                  </div>

                  <div className="bg-[#101010] border border-[#222] p-5 rounded-lg">
                    <span className="text-[10px] font-mono uppercase text-gray-500 tracking-wider">DRAFT PIECES</span>
                    <div className="text-2xl sm:text-3xl font-mono font-bold text-amber-400 mt-1">
                      {products.filter(p => !p.isPublished).length}
                    </div>
                  </div>

                  <div className="bg-[#101010] border border-[#222] p-5 rounded-lg">
                    <span className="text-[10px] font-mono uppercase text-gray-500 tracking-wider">CATEGORIES</span>
                    <div className="text-2xl sm:text-3xl font-mono font-bold text-white mt-1">{categories.length}</div>
                  </div>
                </div>
              </div>

              {/* Inventory Alerts & Blocked Sizes Health Monitor */}
              <div className="bg-[#0E0E0E] border border-[#222] rounded-xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#202020] pb-3">
                  <div>
                    <h3 className="font-editorial text-base font-bold uppercase text-white flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-[#C4151C]" />
                      <span>Inventory Health, Out-of-Stock &amp; Blocked-Size Alerts</span>
                    </h3>
                    <p className="text-[11px] font-mono text-gray-400 mt-0.5">
                      Monitor sold-out items, size-specific blocks, and articles below 10 remaining units.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('products')}
                    className="text-xs font-mono text-[#C4151C] hover:underline self-start sm:self-auto"
                  >
                    Manage Stock &amp; Sizes &rarr;
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
                  <div className="p-4 rounded-lg bg-[#141414] border border-white/10">
                    <div className="text-gray-400 text-[10px] uppercase">Marked Out of Stock</div>
                    <div className="text-xl font-bold text-rose-400 mt-1">
                      {products.filter(p => isProductOutOfStock(p)).length} Articles
                    </div>
                  </div>
                  <div className="p-4 rounded-lg bg-[#141414] border border-white/10">
                    <div className="text-gray-400 text-[10px] uppercase">Partial Size Blocks</div>
                    <div className="text-xl font-bold text-amber-400 mt-1">
                      {products.filter(p => (p.outOfStockSizes?.length || 0) > 0).length} Articles
                    </div>
                  </div>
                  <div className="p-4 rounded-lg bg-[#141414] border border-white/10">
                    <div className="text-gray-400 text-[10px] uppercase">Low Inventory (&lt; 10 units)</div>
                    <div className="text-xl font-bold text-yellow-300 mt-1">
                      {products.filter(p => !isProductOutOfStock(p) && (p.stock ?? 0) < 10).length} Articles
                    </div>
                  </div>
                </div>

                {products.some(p => isProductOutOfStock(p) || (p.outOfStockSizes?.length || 0) > 0 || (p.stock ?? 0) < 10) && (
                  <div className="space-y-2 pt-1">
                    {products
                      .filter(p => isProductOutOfStock(p) || (p.outOfStockSizes?.length || 0) > 0 || (p.stock ?? 0) < 10)
                      .slice(0, 6)
                      .map((p) => (
                        <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded bg-[#121216] border border-white/[0.06] text-xs font-mono">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white">{p.name}</span>
                            {isProductOutOfStock(p) && (
                              <span className="px-2 py-0.5 rounded bg-rose-950/60 text-rose-300 border border-rose-700/50 text-[10px] font-bold">
                                OUT OF STOCK
                              </span>
                            )}
                            {(p.outOfStockSizes?.length || 0) > 0 && (
                              <span className="px-2 py-0.5 rounded bg-amber-950/50 text-amber-300 border border-amber-700/50 text-[10px]">
                                Blocked: {p.outOfStockSizes?.join(', ')}
                              </span>
                            )}
                            {!isProductOutOfStock(p) && (p.stock ?? 0) < 10 && (
                              <span className="px-2 py-0.5 rounded bg-yellow-950/40 text-yellow-300 text-[10px]">
                                Only {p.stock} left
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleStartEdit(p)}
                            className="px-2.5 py-1 bg-[#1D1D24] hover:bg-[#C4151C] text-white rounded text-[10px] font-bold transition-colors"
                          >
                            Edit Stock
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {/* Quick Actions */}
              <div className="bg-[#0E0E0E] border border-[#222] rounded-xl p-6">
                <h3 className="font-editorial text-base font-bold uppercase text-white mb-4">
                  Quick Actions
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="p-4 bg-[#141414] hover:bg-[#1A1A1A] border border-[#2E2E2E] hover:border-[#C4151C]/50 rounded flex items-center gap-3 text-left group transition-colors"
                  >
                    <ShoppingBag className="w-5 h-5 text-[#C4151C] group-hover:scale-110 transition-transform" />
                    <div>
                      <div className="font-bold text-white">Orders &amp; Sales Invoices</div>
                      <div className="text-[10px] text-gray-500">Track orders amount &amp; daily velocity</div>
                    </div>
                  </button>

                  <button
                    onClick={handleStartAdd}
                    className="p-4 bg-[#141414] hover:bg-[#1A1A1A] border border-[#2E2E2E] rounded flex items-center gap-3 text-left group"
                  >
                    <PlusCircle className="w-5 h-5 text-[#C4151C] group-hover:scale-110 transition-transform" />
                    <div>
                      <div className="font-bold text-white">Upload New Article</div>
                      <div className="text-[10px] text-gray-500">Upload your T-shirt photos and set prices</div>
                    </div>
                  </button>

                  <button
                    onClick={() => setActiveTab('appearance')}
                    className="p-4 bg-[#141414] hover:bg-[#1A1A1A] border border-[#2E2E2E] rounded flex items-center gap-3 text-left group"
                  >
                    <Sliders className="w-5 h-5 text-[#C4151C] group-hover:scale-110 transition-transform" />
                    <div>
                      <div className="font-bold text-white">Reorder Clothing Rail</div>
                      <div className="text-[10px] text-gray-500">Change horizontal sequence on homepage</div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================
              SECTION: ORDERS & SALES ANALYTICS
          ======================================================== */}
          {activeTab === 'orders' && (
            <div className="space-y-8 max-w-6xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#202020] pb-5">
                <div>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-bold uppercase tracking-tight text-white flex items-center gap-3">
                    <ShoppingBag className="w-7 h-7 text-[#C4151C]" />
                    <span>Orders &amp; Sales Management</span>
                  </h2>
                  <p className="text-xs font-mono text-gray-400 mt-1">
                    Store owner financial controls: live gross sales, order fulfillment, customer invoices, and daily velocity.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={exportOrdersCsv}
                    className="flex items-center gap-1.5 px-3 py-2 bg-[#141414] hover:bg-[#1E1E1E] text-xs font-mono border border-[#2D2D2D] rounded text-gray-300 hover:text-white transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#C4151C]" />
                    <span>EXPORT CSV</span>
                  </button>
                  <button
                    onClick={loadData}
                    className="flex items-center gap-1.5 px-3 py-2 bg-[#141414] hover:bg-[#1E1E1E] text-xs font-mono border border-[#2D2D2D] rounded text-gray-300 hover:text-white transition-colors"
                    title="Reload Orders"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-[#C4151C]' : ''}`} />
                    <span>REFRESH</span>
                  </button>
                </div>
              </div>

              {/* Financial KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#0F0F0F] border border-[#242424] p-5 rounded-xl relative overflow-hidden">
                  <div className="flex items-center justify-between text-gray-400 mb-1">
                    <span className="text-[10px] font-mono uppercase tracking-wider">TOTAL REVENUE (INR)</span>
                    <DollarSign className="w-4 h-4 text-[#C4151C]" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-mono font-bold text-white mt-1">
                    ₹{orderAnalytics ? orderAnalytics.totalRevenue.toLocaleString('en-IN') : '0'}
                  </div>
                  <div className="text-[10px] font-mono text-emerald-400 mt-2 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    Net paid &amp; COD confirmed gross
                  </div>
                </div>

                <div className="bg-[#0F0F0F] border border-[#242424] p-5 rounded-xl relative overflow-hidden">
                  <div className="flex items-center justify-between text-gray-400 mb-1">
                    <span className="text-[10px] font-mono uppercase tracking-wider">TOTAL ORDERS PLACED</span>
                    <ShoppingBag className="w-4 h-4 text-[#C4151C]" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-mono font-bold text-white mt-1">
                    {orderAnalytics ? orderAnalytics.totalOrders : orders.length}
                  </div>
                  <div className="text-[10px] font-mono text-gray-400 mt-2">
                    {orders.filter(o => o.orderStatus === 'delivered').length} delivered • {orders.filter(o => o.orderStatus === 'processing' || o.orderStatus === 'shipped').length} in transit
                  </div>
                </div>

                <div className="bg-[#0F0F0F] border border-[#242424] p-5 rounded-xl relative overflow-hidden">
                  <div className="flex items-center justify-between text-gray-400 mb-1">
                    <span className="text-[10px] font-mono uppercase tracking-wider">TODAY'S ORDERS VELOCITY</span>
                    <Calendar className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-mono font-bold text-emerald-400 mt-1">
                    {orderAnalytics ? orderAnalytics.todayOrdersCount : 0} Orders
                  </div>
                  <div className="text-[10px] font-mono text-gray-400 mt-2">
                    Today's Sales: ₹{orderAnalytics ? orderAnalytics.todayRevenue.toLocaleString('en-IN') : '0'}
                  </div>
                </div>

                <div className="bg-[#0F0F0F] border border-[#242424] p-5 rounded-xl relative overflow-hidden">
                  <div className="flex items-center justify-between text-gray-400 mb-1">
                    <span className="text-[10px] font-mono uppercase tracking-wider">AVERAGE ORDER VALUE</span>
                    <TrendingUp className="w-4 h-4 text-[#C4151C]" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-mono font-bold text-white mt-1">
                    ₹{orderAnalytics ? orderAnalytics.averageOrderValue.toLocaleString('en-IN') : '0'}
                  </div>
                  <div className="text-[10px] font-mono text-gray-400 mt-2">
                    Average gross basket per customer
                  </div>
                </div>
              </div>

              {/* HOW MANY ORDERS GET IN A DAY: DAILY VELOCITY MATRIX */}
              <div className="bg-[#0D0D0D] border border-[#242424] rounded-xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#202020] pb-4">
                  <div>
                    <h3 className="font-editorial text-lg font-bold uppercase text-white flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-[#C4151C]" />
                      <span>Daily Order Velocity — How Many Orders Get In A Day</span>
                    </h3>
                    <p className="text-xs font-mono text-gray-400 mt-0.5">
                      Breakdown of customer orders and gross revenue received per day across India.
                    </p>
                  </div>
                  {orderDateFilter !== 'all' && (
                    <button
                      onClick={() => setOrderDateFilter('all')}
                      className="text-xs font-mono text-red-400 hover:text-white bg-red-950/40 border border-red-800/60 px-3 py-1 rounded flex items-center gap-1.5 self-start sm:self-auto"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reset Day Filter ({orderDateFilter})</span>
                    </button>
                  )}
                </div>

                {orderAnalytics && orderAnalytics.dailyBreakdown && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
                    {orderAnalytics.dailyBreakdown.map((day) => {
                      const maxOrders = Math.max(...orderAnalytics.dailyBreakdown.map(d => d.ordersCount), 1);
                      const percent = Math.min(100, Math.round((day.ordersCount / maxOrders) * 100));
                      const isToday = day.date === new Date().toISOString().split('T')[0];
                      const isSelected = orderDateFilter === day.date;

                      return (
                        <div
                          key={day.date}
                          onClick={() => setOrderDateFilter(isSelected ? 'all' : day.date)}
                          className={`p-4 rounded-lg border transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#1C1213] border-[#C4151C] shadow-lg shadow-[#C4151C]/10 ring-1 ring-[#C4151C]'
                              : 'bg-[#121212] border-[#222] hover:border-[#3A3A3A] hover:bg-[#161616]'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-3.5 h-3.5 text-[#C4151C]" />
                              <span className="font-mono text-xs font-bold text-white">{day.displayDate}</span>
                            </div>
                            {isToday ? (
                              <span className="text-[9px] font-mono uppercase bg-emerald-950 text-emerald-400 border border-emerald-800 px-1.5 py-0.5 rounded font-bold">
                                Today
                              </span>
                            ) : (
                              <span className="text-[9px] font-mono text-gray-500 uppercase">{day.date}</span>
                            )}
                          </div>

                          <div className="flex items-baseline justify-between mt-3">
                            <div>
                              <div className="text-xl font-mono font-bold text-white">
                                {day.ordersCount} <span className="text-xs font-normal text-gray-400">{day.ordersCount === 1 ? 'order' : 'orders'}</span>
                              </div>
                              <div className="text-[11px] font-mono text-gray-400 mt-0.5">
                                {day.itemsCount} garments sold
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-base font-mono font-bold text-white">
                                ₹{day.totalRevenue.toLocaleString('en-IN')}
                              </div>
                              <div className="text-[10px] font-mono text-gray-500">
                                ₹{day.aov.toLocaleString('en-IN')} AOV
                              </div>
                            </div>
                          </div>

                          {/* Visual Velocity Bar */}
                          <div className="mt-3 bg-[#202020] h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-[#8E1015] to-[#C4151C] h-full rounded-full transition-all"
                              style={{ width: `${percent}%` }}
                            />
                          </div>

                          <div className="mt-2 text-[10px] font-mono text-right text-gray-400">
                            {isSelected ? '✓ Showing orders below' : 'Click to filter orders'}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* SEARCH, FILTERS & ORDERS TABLE */}
              <div className="bg-[#0D0D0D] border border-[#242424] rounded-xl p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#C4151C]" />
                    <h3 className="font-editorial text-lg font-bold uppercase text-white">
                      Customer Orders Register ({filteredOrders.length})
                    </h3>
                  </div>

                  {/* Date Filter Pills */}
                  <div className="flex items-center gap-1.5 flex-wrap text-xs font-mono">
                    <button
                      onClick={() => setOrderDateFilter('all')}
                      className={`px-2.5 py-1 rounded transition-colors ${
                        orderDateFilter === 'all'
                          ? 'bg-[#C4151C] text-white font-bold'
                          : 'bg-[#181818] text-gray-400 hover:text-white border border-[#2A2A2A]'
                      }`}
                    >
                      All Time
                    </button>
                    <button
                      onClick={() => setOrderDateFilter('today')}
                      className={`px-2.5 py-1 rounded transition-colors ${
                        orderDateFilter === 'today'
                          ? 'bg-[#C4151C] text-white font-bold'
                          : 'bg-[#181818] text-gray-400 hover:text-white border border-[#2A2A2A]'
                      }`}
                    >
                      Today
                    </button>
                    <button
                      onClick={() => setOrderDateFilter('last7')}
                      className={`px-2.5 py-1 rounded transition-colors ${
                        orderDateFilter === 'last7'
                          ? 'bg-[#C4151C] text-white font-bold'
                          : 'bg-[#181818] text-gray-400 hover:text-white border border-[#2A2A2A]'
                      }`}
                    >
                      Last 7 Days
                    </button>
                    <button
                      onClick={() => setOrderDateFilter('last30')}
                      className={`px-2.5 py-1 rounded transition-colors ${
                        orderDateFilter === 'last30'
                          ? 'bg-[#C4151C] text-white font-bold'
                          : 'bg-[#181818] text-gray-400 hover:text-white border border-[#2A2A2A]'
                      }`}
                    >
                      Last 30 Days
                    </button>
                  </div>
                </div>

                {/* Filter and Search Bar */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="relative md:col-span-2">
                    <Search className="w-4 h-4 absolute left-3 top-3 text-gray-500" />
                    <input
                      type="text"
                      placeholder="Search by Order #, Customer Name, Phone, City, Garment..."
                      value={orderSearchQuery}
                      onChange={(e) => setOrderSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-[#141414] border border-[#2A2A2A] rounded text-white text-xs font-mono focus:border-[#C4151C] focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-gray-500" />
                    <select
                      value={orderFilterStatus}
                      onChange={(e) => setOrderFilterStatus(e.target.value)}
                      className="w-full bg-[#141414] border border-[#2A2A2A] rounded p-2 text-white text-xs font-mono focus:border-[#C4151C] focus:outline-none"
                    >
                      <option value="all">All Statuses ({orders.length})</option>
                      <option value="placed">Placed ({orders.filter(o => o.orderStatus === 'placed').length})</option>
                      <option value="processing">Processing ({orders.filter(o => o.orderStatus === 'processing').length})</option>
                      <option value="shipped">Shipped ({orders.filter(o => o.orderStatus === 'shipped').length})</option>
                      <option value="delivered">Delivered ({orders.filter(o => o.orderStatus === 'delivered').length})</option>
                      <option value="cancelled">Cancelled ({orders.filter(o => o.orderStatus === 'cancelled').length})</option>
                    </select>
                  </div>
                </div>

                {/* Orders List Table */}
                {filteredOrders.length === 0 ? (
                  <div className="text-center py-12 border border-dashed border-[#262626] rounded-lg">
                    <ShoppingBag className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                    <p className="text-sm font-mono text-gray-400">No orders found matching the filter criteria.</p>
                    <button
                      onClick={() => {
                        setOrderSearchQuery('');
                        setOrderFilterStatus('all');
                        setOrderDateFilter('all');
                      }}
                      className="mt-3 text-xs font-mono text-[#C4151C] hover:underline"
                    >
                      Clear all filters
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-mono">
                      <thead className="bg-[#141414] text-gray-400 uppercase text-[10px] tracking-wider border-y border-[#242424]">
                        <tr>
                          <th className="py-3 px-3">Order # &amp; Date</th>
                          <th className="py-3 px-3">Customer</th>
                          <th className="py-3 px-3">Garments</th>
                          <th className="py-3 px-3">Amount</th>
                          <th className="py-3 px-3">Payment</th>
                          <th className="py-3 px-3">Fulfillment Status</th>
                          <th className="py-3 px-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1F1F1F]">
                        {filteredOrders.map((ord) => {
                          const dateObj = new Date(ord.createdAt);
                          const dateFormatted = dateObj.toLocaleDateString('en-IN', {
                            month: 'short',
                            day: 'numeric'
                          });
                          const timeFormatted = dateObj.toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit'
                          });

                          return (
                            <tr key={ord.id} className="hover:bg-[#121212] transition-colors">
                              <td className="py-3.5 px-3">
                                <div className="font-bold text-white">{ord.orderNumber}</div>
                                <div className="text-[10px] text-gray-400 mt-0.5 flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-gray-500" />
                                  <span>{dateFormatted}, {timeFormatted}</span>
                                </div>
                              </td>

                              <td className="py-3.5 px-3">
                                <div className="font-bold text-gray-200">{ord.customer.fullName}</div>
                                <div className="text-[10px] text-gray-400">{ord.customer.city}, {ord.customer.state}</div>
                                <a
                                  href={`tel:${ord.customer.phone}`}
                                  className="text-[10px] text-gray-500 hover:text-white flex items-center gap-1 mt-0.5"
                                >
                                  <Phone className="w-2.5 h-2.5 text-gray-500" />
                                  <span>{ord.customer.phone}</span>
                                </a>
                              </td>

                              <td className="py-3.5 px-3">
                                <div className="flex items-center gap-1.5 flex-wrap max-w-xs">
                                  {ord.items.slice(0, 2).map((item, i) => (
                                    <div key={i} className="flex items-center gap-1.5 bg-[#171717] border border-[#292929] px-1.5 py-1 rounded">
                                      {item.thumbnail && (
                                        <img
                                          src={item.thumbnail}
                                          alt=""
                                          className="w-5 h-5 rounded object-cover border border-white/10"
                                        />
                                      )}
                                      <span className="text-[10px] text-gray-300 truncate max-w-[100px]">
                                        {item.size} • {item.color}
                                      </span>
                                    </div>
                                  ))}
                                  {ord.items.length > 2 && (
                                    <span className="text-[10px] text-gray-500">
                                      +{ord.items.length - 2} more
                                    </span>
                                  )}
                                </div>
                              </td>

                              <td className="py-3.5 px-3">
                                <div className="font-bold text-white text-sm">
                                  ₹{ord.total.toLocaleString('en-IN')}
                                </div>
                                <div className="text-[10px] text-gray-500">
                                  {ord.items.reduce((s, it) => s + (it.quantity || 1), 0)} items
                                </div>
                              </td>

                              <td className="py-3.5 px-3">
                                <span className={`inline-block px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
                                  ord.paymentStatus === 'paid'
                                    ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800'
                                    : ord.paymentStatus === 'cod'
                                    ? 'bg-amber-950/80 text-amber-400 border border-amber-800'
                                    : 'bg-zinc-800 text-gray-300'
                                }`}>
                                  {ord.paymentMethod.toUpperCase()} ({ord.paymentStatus})
                                </span>
                              </td>

                              <td className="py-3.5 px-3">
                                <select
                                  value={ord.orderStatus}
                                  onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                                  disabled={isUpdatingStatus}
                                  className={`text-[11px] font-mono px-2 py-1 rounded border focus:outline-none transition-colors cursor-pointer ${
                                    ord.orderStatus === 'delivered'
                                      ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800'
                                      : ord.orderStatus === 'shipped'
                                      ? 'bg-blue-950/60 text-blue-300 border-blue-800'
                                      : ord.orderStatus === 'processing'
                                      ? 'bg-purple-950/60 text-purple-300 border-purple-800'
                                      : ord.orderStatus === 'cancelled'
                                      ? 'bg-red-950/60 text-red-300 border-red-800'
                                      : 'bg-amber-950/60 text-amber-300 border-amber-800'
                                  }`}
                                >
                                  <option value="placed">Placed</option>
                                  <option value="processing">Processing</option>
                                  <option value="shipped">Shipped</option>
                                  <option value="delivered">Delivered</option>
                                  <option value="cancelled">Cancelled</option>
                                </select>
                              </td>

                              <td className="py-3.5 px-3 text-right">
                                <button
                                  onClick={() => {
                                    setSelectedOrder(ord);
                                    setEditingTrackingNumber(ord.trackingNumber || '');
                                  }}
                                  className="px-2.5 py-1.5 bg-[#1C1C1C] hover:bg-[#252525] border border-[#333] hover:border-white text-gray-300 hover:text-white rounded text-[11px] font-mono transition-colors inline-flex items-center gap-1.5"
                                >
                                  <FileText className="w-3 h-3 text-[#C4151C]" />
                                  <span>Invoice</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ========================================================
              SECTION 2: PRODUCTS LIST
          ======================================================== */}
          {activeTab === 'products' && (
            <div className="space-y-6 max-w-7xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#202020] pb-5">
                <div>
                  <h2 className="font-editorial text-2xl font-bold uppercase text-white">
                    Clothing Articles ({filteredProducts.length} / {products.length})
                  </h2>
                  <p className="text-xs font-mono text-gray-400 mt-0.5">
                    Edit existing articles, toggle Out-of-Stock status, or click size badges to block individual sizes on the main website.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={exportCatalogCsv}
                    className="px-3.5 py-2.5 bg-[#141414] hover:bg-[#1E1E1E] border border-[#2D2D2D] text-gray-300 hover:text-white text-xs font-mono font-bold uppercase rounded flex items-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#C4151C]" />
                    <span>CSV</span>
                  </button>
                  <button
                    onClick={handleStartAdd}
                    className="px-5 py-2.5 bg-[#C4151C] hover:bg-[#D91B22] text-white text-xs font-mono font-bold uppercase tracking-wider rounded flex items-center gap-2 shadow-lg"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>ADD NEW ARTICLE</span>
                  </button>
                </div>
              </div>

              {/* Filters & Search Toolbar */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs font-mono">
                <div className="sm:col-span-5 relative">
                  <Search className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by article name, SKU or category..."
                    className="w-full bg-[#121212] border border-[#282828] rounded pl-9 pr-3 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-[#C4151C]"
                  />
                </div>

                <div className="sm:col-span-3">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full bg-[#121212] border border-[#282828] rounded p-2.5 text-white focus:outline-none focus:border-[#C4151C]"
                  >
                    <option value="all">All Categories</option>
                    {categories.filter(c => c.slug !== 'all').map((c) => (
                      <option key={c.id} value={c.slug}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as any)}
                    className="w-full bg-[#121212] border border-[#282828] rounded p-2.5 text-white focus:outline-none focus:border-[#C4151C]"
                  >
                    <option value="all">All Statuses</option>
                    <option value="published">Published</option>
                    <option value="draft">Drafts</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <select
                    value={stockFilter}
                    onChange={(e) => setStockFilter(e.target.value as any)}
                    className="w-full bg-[#121212] border border-[#282828] rounded p-2.5 text-white focus:outline-none focus:border-[#C4151C]"
                  >
                    <option value="all">All Stock</option>
                    <option value="in_stock">In Stock</option>
                    <option value="out_of_stock">Out of Stock</option>
                    <option value="size_blocked">Size Blocked</option>
                    <option value="low_stock">Low (&lt; 10)</option>
                  </select>
                </div>
              </div>

              {/* Product Table */}
              <div className="border border-[#222222] rounded-xl overflow-x-auto bg-[#0D0D0D]">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-[#141414] text-gray-400 uppercase border-b border-[#222] text-[10px]">
                    <tr>
                      <th className="p-3.5">Photo</th>
                      <th className="p-3.5">Article Details</th>
                      <th className="p-3.5">Price</th>
                      <th className="p-3.5">Stock &amp; OOS Toggle</th>
                      <th className="p-3.5">Per-Size Blocking (Click to Block/Unblock)</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1C1C1C]">
                    {filteredProducts.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-10 text-center text-gray-400 font-mono space-y-2">
                          <div>
                            {products.length === 0
                              ? 'No clothing articles loaded yet. Click Refresh or Add New Article.'
                              : 'No clothing articles match the selected filters.'}
                          </div>
                          {products.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setSearchQuery('');
                                setCategoryFilter('all');
                                setStatusFilter('all');
                                setStockFilter('all');
                              }}
                              className="mt-2 px-3 py-1 bg-[#1A1A1A] hover:bg-[#C4151C] text-white rounded text-[11px] font-bold"
                            >
                              Reset Filters
                            </button>
                          )}
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map((p) => {
                        const oos = isProductOutOfStock(p);
                        return (
                          <tr key={p.id} className="hover:bg-white/[0.03] transition-colors">
                            {/* Thumbnail */}
                            <td className="p-3.5 w-16">
                              <div className="w-12 h-14 bg-[#050505] border border-[#2A2A2A] rounded flex items-center justify-center overflow-hidden p-0.5">
                                {p.frontImage ? (
                                  <img src={p.frontImage} alt={p.name} className="max-h-full max-w-full object-contain" />
                                ) : (
                                  <div className="text-[9px] text-gray-600 font-mono text-center">IMG</div>
                                )}
                              </div>
                            </td>

                            {/* Details */}
                            <td className="p-3.5 min-w-[200px]">
                              <div className="font-bold text-white text-sm">{p.name}</div>
                              <div className="text-[11px] text-gray-500 mt-0.5 flex flex-wrap items-center gap-1.5">
                                <span>{p.id}</span>
                                <span>•</span>
                                <span>{p.categoryName}</span>
                                <span>•</span>
                                <span>{p.weightGsm} GSM</span>
                              </div>
                            </td>

                            {/* Price */}
                            <td className="p-3.5 whitespace-nowrap">
                              <span className="font-bold text-white text-sm">₹{p.price.toLocaleString('en-IN')}</span>
                              {p.compareAtPrice && (
                                <span className="text-[11px] text-gray-500 line-through block">
                                  ₹{p.compareAtPrice.toLocaleString('en-IN')}
                                </span>
                              )}
                            </td>

                            {/* Stock +/- & Master Out-of-Stock Switch */}
                            <td className="p-3.5 space-y-2 min-w-[160px]">
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleQuickStockDelta(p, -1)}
                                  className="w-6 h-6 rounded bg-[#181818] hover:bg-[#252525] border border-[#2E2E2E] text-gray-300 font-bold"
                                  title="Decrease stock"
                                >
                                  -
                                </button>
                                <span className={`px-2 py-0.5 rounded text-[11px] font-bold min-w-[60px] text-center ${
                                  oos
                                    ? 'bg-rose-950/60 text-rose-300 border border-rose-700/50'
                                    : p.stock < 10
                                    ? 'bg-amber-950/40 text-amber-400'
                                    : 'bg-green-950/40 text-green-400'
                                }`}>
                                  {p.stock} units
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleQuickStockDelta(p, 1)}
                                  className="w-6 h-6 rounded bg-[#181818] hover:bg-[#252525] border border-[#2E2E2E] text-gray-300 font-bold"
                                  title="Increase stock"
                                >
                                  +
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleToggleOutOfStock(p)}
                                className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider border transition-all ${
                                  p.isOutOfStock
                                    ? 'bg-rose-600/90 text-white border-rose-400 hover:bg-rose-700'
                                    : 'bg-[#16161B] text-emerald-400 border-emerald-800/50 hover:bg-rose-950/50 hover:text-rose-300 hover:border-rose-700/60'
                                }`}
                                title="Click to toggle Out of Stock on main website"
                              >
                                {p.isOutOfStock ? 'OUT OF STOCK (ON)' : 'IN STOCK • MARK OOS'}
                              </button>
                            </td>

                            {/* Per-Size Blocking Quick Chips */}
                            <td className="p-3.5 min-w-[200px]">
                              <div className="flex flex-wrap gap-1">
                                {(p.sizes || ['S', 'M', 'L', 'XL', 'XXL']).map((sz) => {
                                  const isBlocked = p.outOfStockSizes?.includes(sz);
                                  return (
                                    <button
                                      key={sz}
                                      type="button"
                                      onClick={() => handleToggleSizeBlocked(p, sz)}
                                      title={
                                        isBlocked
                                          ? `Size ${sz} is BLOCKED for customers. Click to unblock.`
                                          : `Size ${sz} is Available. Click to mark Out of Stock.`
                                      }
                                      className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-all ${
                                        isBlocked
                                          ? 'bg-rose-950/70 border-rose-500/70 text-rose-300 line-through'
                                          : 'bg-[#16161B] border-white/15 text-emerald-300 hover:border-rose-500/60 hover:text-rose-200'
                                      }`}
                                    >
                                      {sz}
                                    </button>
                                  );
                                })}
                              </div>
                            </td>

                            {/* Publish Status */}
                            <td className="p-3.5">
                              <button
                                onClick={() => handleTogglePublish(p)}
                                className="flex items-center gap-1.5 text-xs hover:underline focus:outline-none"
                                title="Click to toggle publish status"
                              >
                                {p.isPublished ? (
                                  <>
                                    <span className="w-2 h-2 rounded-full bg-green-400" />
                                    <span className="text-green-400 font-bold">Live</span>
                                  </>
                                ) : (
                                  <>
                                    <span className="w-2 h-2 rounded-full bg-gray-600" />
                                    <span className="text-gray-500">Draft</span>
                                  </>
                                )}
                              </button>
                            </td>

                            {/* Actions */}
                            <td className="p-3.5 text-right whitespace-nowrap space-x-1">
                              <a
                                href={`/products/${p.slug || p.id}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded transition-colors"
                                title="Preview on public storefront"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>

                              <button
                                onClick={() => handleStartEdit(p)}
                                className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded transition-colors"
                                title="Edit all product details"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>

                              <button
                                onClick={() => handleDuplicateProduct(p)}
                                className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded transition-colors"
                                title="Duplicate as draft"
                              >
                                <Copy className="w-4 h-4" />
                              </button>

                              <button
                                onClick={() => handleDeleteProduct(p.id, p.name)}
                                className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-950/30 rounded transition-colors"
                                title="Delete permanently"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================
              SECTION 3: ADD NEW PRODUCT & EDIT PRODUCT FORM
          ======================================================== */}
          {activeTab === 'add_product' && editingProduct && (
            <div className="max-w-4xl space-y-6">
              <div className="flex items-center justify-between border-b border-[#202020] pb-4">
                <div>
                  <h2 className="font-editorial text-2xl font-bold uppercase text-white">
                    {isEditingExisting ? `Edit: ${editingProduct.name}` : 'Add New Clothing Article'}
                  </h2>
                  <p className="text-xs font-mono text-gray-400 mt-0.5">
                    Upload photographs, configure pricing in INR, fabric specifications, and publish to the rail.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('products');
                      setEditingProduct(null);
                    }}
                    className="px-4 py-2 border border-[#333] hover:border-gray-400 text-gray-300 text-xs font-mono rounded"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSaveProduct('draft')}
                    className="px-4 py-2 bg-[#1C1C1C] hover:bg-[#282828] text-white text-xs font-mono font-bold rounded border border-[#333]"
                  >
                    Save Draft
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSaveProduct('published')}
                    className="px-5 py-2 bg-[#C4151C] hover:bg-[#D91B22] text-white text-xs font-mono font-bold uppercase rounded shadow-lg flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    <span>Publish To Rail</span>
                  </button>
                </div>
              </div>

              {productFormMessage && (
                <div className={`p-3 rounded text-xs font-mono flex items-center gap-2 ${
                  productFormMessage.type === 'success' 
                    ? 'bg-green-950/40 border border-green-800 text-green-300' 
                    : 'bg-red-950/40 border border-red-800 text-red-300'
                }`}>
                  {productFormMessage.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  <span>{productFormMessage.text}</span>
                </div>
              )}

              {/* PRODUCT IMAGES UPLOADER SECTION */}
              <div className="bg-[#0E0E0E] border border-[#262626] rounded-xl p-6">
                <ProductImageUploader
                  frontImage={editingProduct.frontImage}
                  backImage={editingProduct.backImage}
                  sideImage={editingProduct.sideImage}
                  detailImages={editingProduct.detailImages}
                  onChange={(images) => {
                    setEditingProduct({
                      ...editingProduct,
                      ...images
                    });
                  }}
                />
              </div>

              {/* CORE METADATA FORM */}
              <div className="bg-[#0E0E0E] border border-[#262626] rounded-xl p-6 text-xs font-mono space-y-5">
                <h3 className="font-editorial text-sm font-bold uppercase tracking-wider text-white border-b border-[#202020] pb-2">
                  General Article Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-400 mb-1">ARTICLE NAME *</label>
                    <input
                      type="text"
                      required
                      value={editingProduct.name}
                      onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                      placeholder="e.g. RONIN OVERSIZED HEAVYWEIGHT TEE"
                      className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white focus:outline-none focus:border-[#C4151C]"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 mb-1">SKU / ARTICLE ID *</label>
                    <input
                      type="text"
                      required
                      value={editingProduct.id}
                      onChange={(e) => setEditingProduct({ ...editingProduct, id: e.target.value })}
                      placeholder="e.g. TSV-101"
                      className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white focus:outline-none focus:border-[#C4151C]"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 mb-1">CATEGORY *</label>
                    <select
                      value={editingProduct.category}
                      onChange={(e) => {
                        const sel = categories.find(c => c.slug === e.target.value);
                        setEditingProduct({ 
                          ...editingProduct, 
                          category: e.target.value,
                          categoryName: sel?.name || 'Streetwear'
                        });
                      }}
                      className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white focus:outline-none focus:border-[#C4151C]"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.slug}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-400 mb-1">INVENTORY UNITS IN STOCK *</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={editingProduct.stock}
                      onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                      className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white focus:outline-none focus:border-[#C4151C]"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 mb-1">SELLING PRICE IN INR (₹) *</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={editingProduct.price}
                      onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                      placeholder="2499"
                      className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white focus:outline-none focus:border-[#C4151C]"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 mb-1">COMPARE AT MRP PRICE (₹)</label>
                    <input
                      type="number"
                      min={0}
                      value={editingProduct.compareAtPrice || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, compareAtPrice: Number(e.target.value) })}
                      placeholder="3299"
                      className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white focus:outline-none focus:border-[#C4151C]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-gray-400 mb-1">PRODUCT DESCRIPTION</label>
                    <textarea
                      rows={3}
                      value={editingProduct.description}
                      onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                      placeholder="Describe the silhouette, fabric hand-feel, and streetwear design..."
                      className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white focus:outline-none focus:border-[#C4151C]"
                    />
                  </div>
                </div>

                {/* FABRIC SPECIFICATIONS */}
                <h3 className="font-editorial text-sm font-bold uppercase tracking-wider text-white border-b border-[#202020] pb-2 pt-3">
                  Fabric &amp; Cut Specifications
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-gray-400 mb-1">FABRIC GSM WEIGHT</label>
                    <input
                      type="number"
                      value={editingProduct.weightGsm}
                      onChange={(e) => setEditingProduct({ ...editingProduct, weightGsm: Number(e.target.value) })}
                      placeholder="280"
                      className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-gray-400 mb-1">COMPOSITION</label>
                    <input
                      type="text"
                      value={editingProduct.fabric}
                      onChange={(e) => setEditingProduct({ ...editingProduct, fabric: e.target.value })}
                      placeholder="100% Combed Heavyweight Cotton"
                      className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white"
                    />
                  </div>
                </div>

                {/* MASTER OUT-OF-STOCK & PER-SIZE BLOCKING ENGINE */}
                <h3 className="font-editorial text-sm font-bold uppercase tracking-wider text-white border-b border-[#202020] pb-2 pt-3">
                  Inventory, Out-of-Stock &amp; Per-Size Availability Control
                </h3>

                {/* Whole Article Out of Stock Toggle */}
                <div className="p-4 rounded-lg bg-[#141418] border border-[#2D2D35] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-white uppercase">Mark Entire Article Out of Stock</div>
                    <div className="text-[11px] text-gray-400">
                      Overrides stock units and shows &quot;Sold Out&quot; across storefront cards, quick view, and PDP.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingProduct({ ...editingProduct, isOutOfStock: !editingProduct.isOutOfStock })}
                    className={`px-4 py-2 rounded font-bold uppercase tracking-wider text-xs border transition-colors shrink-0 ${
                      editingProduct.isOutOfStock
                        ? 'bg-rose-600 text-white border-rose-400'
                        : 'bg-[#101014] text-emerald-400 border-emerald-800/50 hover:border-rose-500/50'
                    }`}
                  >
                    {editingProduct.isOutOfStock ? 'STATUS: OUT OF STOCK (CLICK TO RESTORE)' : 'STATUS: IN STOCK (CLICK TO MARK OOS)'}
                  </button>
                </div>

                {/* SIZES OFFERED & PER-SIZE OUT-OF-STOCK BLOCKING */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-[#121216] border border-[#24242C]">
                    <label className="block text-gray-300 font-bold mb-2 uppercase">1. Sizes Offered On Article</label>
                    <div className="flex flex-wrap gap-2">
                      {(['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const).map((sz) => {
                        const isSelected = editingProduct.sizes?.includes(sz);
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => {
                              const newSizes = isSelected
                                ? editingProduct.sizes.filter(s => s !== sz)
                                : [...editingProduct.sizes, sz];
                              setEditingProduct({ ...editingProduct, sizes: newSizes });
                            }}
                            className={`px-3.5 py-1.5 rounded text-xs font-mono font-bold border transition-colors ${
                              isSelected
                                ? 'bg-white text-black border-white'
                                : 'bg-[#141414] text-gray-400 border-[#2D2D2D] hover:border-gray-500'
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-[#121216] border border-rose-900/40">
                    <label className="block text-rose-300 font-bold mb-2 uppercase">2. Block Specific Out-of-Stock Sizes</label>
                    <div className="flex flex-wrap gap-2">
                      {(editingProduct.sizes || ['S', 'M', 'L', 'XL', 'XXL']).map((sz) => {
                        const isBlocked = editingProduct.outOfStockSizes?.includes(sz);
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => {
                              const current = editingProduct.outOfStockSizes || [];
                              const next = isBlocked ? current.filter(s => s !== sz) : [...current, sz];
                              setEditingProduct({ ...editingProduct, outOfStockSizes: next });
                            }}
                            className={`px-3.5 py-1.5 rounded text-xs font-mono font-bold border transition-colors ${
                              isBlocked
                                ? 'bg-rose-600 text-white border-rose-400 line-through'
                                : 'bg-[#141414] text-emerald-300 border-emerald-800/40 hover:border-rose-500/60'
                            }`}
                          >
                            {isBlocked ? `${sz} (BLOCKED)` : `${sz} (OPEN)`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* MERCHANDISING FLAGS, COLORWAYS, FIT, TAGS & CARE */}
                <h3 className="font-editorial text-sm font-bold uppercase tracking-wider text-white border-b border-[#202020] pb-2 pt-3">
                  Merchandising Flags, Colors &amp; Care
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-400 mb-1">FIT ARCHITECTURE</label>
                    <input
                      type="text"
                      value={editingProduct.fit || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, fit: e.target.value })}
                      placeholder="Signature Oversized Boxy Streetwear Cut"
                      className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-400 mb-1">URL SLUG</label>
                    <input
                      type="text"
                      value={editingProduct.slug || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, slug: e.target.value })}
                      placeholder="auto-generated-from-name"
                      className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-400 mb-1">SEARCH TAGS (COMMA SEPARATED)</label>
                    <input
                      type="text"
                      value={(editingProduct.tags || []).join(', ')}
                      onChange={(e) => setEditingProduct({
                        ...editingProduct,
                        tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean)
                      })}
                      placeholder="Oversized, Heavyweight, Samurai"
                      className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white"
                    />
                  </div>
                  <div className="flex items-end gap-4 pb-1">
                    <label className="flex items-center gap-2 cursor-pointer text-white">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProduct.isNew)}
                        onChange={(e) => setEditingProduct({ ...editingProduct, isNew: e.target.checked })}
                        className="accent-[#C4151C] w-4 h-4"
                      />
                      <span>New Drop Badge</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-white">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProduct.isFeatured)}
                        onChange={(e) => setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })}
                        className="accent-[#C4151C] w-4 h-4"
                      />
                      <span>Best Seller / Featured</span>
                    </label>
                  </div>
                </div>

                {/* Colorways Editor */}
                <div className="space-y-2">
                  <label className="block text-gray-400">COLORWAYS &amp; SWATCHES</label>
                  <div className="flex flex-wrap gap-2">
                    {(editingProduct.colors || []).map((c, idx) => (
                      <div key={idx} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#141418] border border-white/15">
                        <span className="w-3.5 h-3.5 rounded-full border border-white/25" style={{ backgroundColor: c.hex }} />
                        <span className="text-white">{c.name}</span>
                        {(editingProduct.colors || []).length > 1 && (
                          <button
                            type="button"
                            onClick={() => setEditingProduct({
                              ...editingProduct,
                              colors: editingProduct.colors.filter((_, i) => i !== idx)
                            })}
                            className="text-gray-400 hover:text-rose-400"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={newColorName}
                      onChange={(e) => setNewColorName(e.target.value)}
                      placeholder="Add color (e.g. Crimson Rust)"
                      className="bg-[#141414] border border-[#2D2D2D] rounded px-3 py-2 text-white"
                    />
                    <input
                      type="color"
                      value={newColorHex}
                      onChange={(e) => setNewColorHex(e.target.value)}
                      className="h-9 w-12 bg-[#141414] border border-[#2D2D2D] rounded cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newColorName.trim()) return;
                        setEditingProduct({
                          ...editingProduct,
                          colors: [
                            ...(editingProduct.colors || []),
                            { name: newColorName.trim(), hex: newColorHex, tagLabel: newColorName.trim().toUpperCase() }
                          ]
                        });
                        setNewColorName('');
                      }}
                      className="px-3.5 py-2 bg-[#1D1D24] hover:bg-[#C4151C] text-white rounded font-bold uppercase"
                    >
                      + Add Swatch
                    </button>
                  </div>
                </div>

                {/* PHOTOGRAPH SCALE & FIT FOR RAIL */}
                <h3 className="font-editorial text-sm font-bold uppercase tracking-wider text-white border-b border-[#202020] pb-2 pt-3">
                  Rail Presentation Scale
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div>
                    <label className="block text-gray-400 mb-1">
                      IMAGE DISPLAY SCALE: {editingProduct.imageScale || 100}%
                    </label>
                    <input
                      type="range"
                      min={70}
                      max={130}
                      value={editingProduct.imageScale || 100}
                      onChange={(e) => setEditingProduct({ ...editingProduct, imageScale: Number(e.target.value) })}
                      className="w-full accent-[#C4151C]"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 mb-1">IMAGE FIT</label>
                    <select
                      value={editingProduct.imageFit || 'contain'}
                      onChange={(e) => setEditingProduct({ ...editingProduct, imageFit: e.target.value as any })}
                      className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2 text-white"
                    >
                      <option value="contain">Contain (Preserve Full Garment Shape)</option>
                      <option value="cover">Cover (Fill Container)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* BOTTOM SUBMIT BUTTONS */}
              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => handleSaveProduct('draft')}
                  className="px-6 py-3 bg-[#1C1C1C] hover:bg-[#282828] text-white text-xs font-mono font-bold rounded border border-[#333]"
                >
                  Save As Draft
                </button>

                <button
                  type="button"
                  onClick={() => handleSaveProduct('published')}
                  className="px-8 py-3 bg-[#C4151C] hover:bg-[#D91B22] text-white text-xs font-mono font-bold uppercase rounded shadow-xl flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Publish To Rail</span>
                </button>
              </div>
            </div>
          )}

          {/* ========================================================
              SECTION 4: CATEGORIES MANAGER
          ======================================================== */}
          {activeTab === 'categories' && (
            <div className="space-y-6 max-w-4xl">
              <div className="border-b border-[#202020] pb-4">
                <h2 className="font-editorial text-2xl font-bold uppercase text-white">
                  Categories &amp; Collections
                </h2>
                <p className="text-xs font-mono text-gray-400 mt-0.5">
                  Organize your clothing articles into collections shown on the horizontal rail filter.
                </p>
              </div>

              {/* Add category form */}
              <div className="bg-[#0E0E0E] border border-[#262626] rounded-xl p-5 text-xs font-mono">
                <h3 className="font-bold uppercase text-white mb-3">Add New Collection</h3>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const form = e.target as HTMLFormElement;
                    const name = (form.elements.namedItem('catName') as HTMLInputElement).value;
                    try {
                      await api.createCategory({ name });
                      form.reset();
                      loadData();
                    } catch (err: any) {
                      alert(err.message || 'Failed to create category');
                    }
                  }}
                  className="flex gap-3"
                >
                  <input
                    name="catName"
                    type="text"
                    required
                    placeholder="e.g. Acid Wash Hoodies, Limited Editions..."
                    className="flex-1 bg-[#141414] border border-[#2D2D2D] rounded px-3 py-2 text-white"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#C4151C] hover:bg-[#D91B22] text-white font-bold uppercase rounded"
                  >
                    Add Category
                  </button>
                </form>
              </div>

              {/* Categories List */}
              <div className="border border-[#222] rounded-xl overflow-hidden bg-[#0D0D0D]">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-[#141414] text-gray-400 uppercase border-b border-[#222]">
                    <tr>
                      <th className="p-3.5">Category Name</th>
                      <th className="p-3.5">Slug</th>
                      <th className="p-3.5">Associated Articles</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1C1C1C]">
                    {categories.map((c) => {
                      const count = c.slug === 'all' 
                        ? products.length 
                        : products.filter(p => p.category === c.slug).length;

                      return (
                        <tr key={c.id} className="hover:bg-white/5">
                          <td className="p-3.5 font-bold text-white">
                            {editingCategoryId === c.id ? (
                              <form
                                onSubmit={async (e) => {
                                  e.preventDefault();
                                  await api.updateCategory(c.id, { name: editingCategoryName });
                                  setEditingCategoryId(null);
                                  await loadData();
                                  notifyAdmin('success', `Renamed collection to ${editingCategoryName}.`);
                                }}
                                className="flex items-center gap-2"
                              >
                                <input
                                  type="text"
                                  required
                                  value={editingCategoryName}
                                  onChange={(e) => setEditingCategoryName(e.target.value)}
                                  className="bg-[#16161B] border border-[#C4151C] rounded px-2.5 py-1 text-white"
                                />
                                <button type="submit" className="px-2.5 py-1 bg-[#C4151C] text-white rounded text-[10px] font-bold">
                                  Save
                                </button>
                                <button type="button" onClick={() => setEditingCategoryId(null)} className="text-gray-400">
                                  Cancel
                                </button>
                              </form>
                            ) : (
                              c.name
                            )}
                          </td>
                          <td className="p-3.5 text-gray-400">{c.slug}</td>
                          <td className="p-3.5 text-gray-300">{count} products</td>
                          <td className="p-3.5 text-right space-x-2">
                            {c.slug !== 'all' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingCategoryId(c.id);
                                    setEditingCategoryName(c.name);
                                  }}
                                  className="p-1 text-gray-400 hover:text-white"
                                  title="Rename collection"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={async () => {
                                    if (confirm(`Delete category "${c.name}"?`)) {
                                      await api.deleteCategory(c.id);
                                      loadData();
                                    }
                                  }}
                                  className="p-1 text-gray-500 hover:text-red-400"
                                  title="Delete"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================
              SECTION 5: CATALOG RAIL APPEARANCE & ORDERING
          ======================================================== */}
          {activeTab === 'appearance' && catalogSettings && (
            <div className="space-y-6 max-w-4xl">
              <div className="flex items-center justify-between border-b border-[#202020] pb-4">
                <div>
                  <h2 className="font-editorial text-2xl font-bold uppercase text-white">
                    Catalog Rail Appearance
                  </h2>
                  <p className="text-xs font-mono text-gray-400 mt-0.5">
                    Customize rail typography, suspension style, and drag/move products into custom order.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    await Promise.all([
                      api.updateCatalogSettings(catalogSettings),
                      storeSettings ? api.updateStoreSettings(storeSettings) : Promise.resolve()
                    ]);
                    setAppearanceSaved(true);
                    if (onProductsUpdated) onProductsUpdated();
                    setTimeout(() => setAppearanceSaved(false), 2000);
                  }}
                  className="px-5 py-2 bg-[#C4151C] hover:bg-[#D91B22] text-white text-xs font-mono font-bold uppercase rounded flex items-center gap-1.5 shadow"
                >
                  <Save className="w-4 h-4" />
                  <span>Save All Settings</span>
                </button>
              </div>

              {appearanceSaved && (
                <div className="p-3 bg-green-950/40 border border-green-800 text-green-300 text-xs font-mono rounded flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  <span>Catalog &amp; Hero appearance settings saved and applied to website.</span>
                </div>
              )}

              {/* Homepage Hero Section Typography */}
              {storeSettings && (
                <div className="bg-[#0E0E0E] border border-[#262626] rounded-xl p-5 text-xs font-mono space-y-4">
                  <div className="flex items-center justify-between border-b border-[#202020] pb-2">
                    <h3 className="font-editorial text-sm font-bold uppercase text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#C4151C]" />
                      <span>Hero Section Typography (Wear Your Legacy)</span>
                    </h3>
                    <span className="text-[10px] text-amber-400 font-mono bg-amber-950/40 border border-amber-800/60 px-2 py-0.5 rounded">
                      Live on Homepage
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-white font-bold tracking-wider uppercase text-[11px]">
                        TEXT VISIBLE BELOW "WEAR YOUR LEGACY" (HERO SUBTEXT)
                      </label>
                      <span className="text-[10px] text-gray-400 font-mono">Customizable Paragraph</span>
                    </div>
                    <textarea
                      rows={3}
                      value={storeSettings.heroDescription ?? 'Premium heavyweight streetwear inspired by ancient discipline, relentless strength, and raw individuality. Engineered in 280–420 GSM custom loopback fabrics.'}
                      onChange={(e) => setStoreSettings({ ...storeSettings, heroDescription: e.target.value })}
                      placeholder="Type the paragraph to display under Wear Your Legacy..."
                      className="w-full bg-[#141414] border border-[#303030] rounded p-3 text-white text-xs leading-relaxed focus:border-[#C4151C] focus:outline-none transition-colors"
                    />
                    <p className="text-[10px] text-gray-500 mt-1">
                      Type anything you want here. This paragraph appears directly beneath the "WEAR YOUR LEGACY" headline on the storefront.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <div>
                      <label className="block text-gray-400 mb-1">HERO MAIN HEADLINE</label>
                      <input
                        type="text"
                        value={storeSettings.heroHeadline ?? 'Wear Your Legacy.'}
                        onChange={(e) => setStoreSettings({ ...storeSettings, heroHeadline: e.target.value })}
                        className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white focus:border-[#C4151C] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-gray-400 mb-1">NAVBAR SUBTITLE (UNDER LOGO)</label>
                      <input
                        type="text"
                        value={storeSettings.brandSubtext ?? 'HAUTE STREETWEAR'}
                        onChange={(e) => setStoreSettings({ ...storeSettings, brandSubtext: e.target.value })}
                        placeholder="HAUTE STREETWEAR"
                        className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white focus:border-[#C4151C] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Headings form */}
              <div className="bg-[#0E0E0E] border border-[#262626] rounded-xl p-5 text-xs font-mono space-y-4">
                <h3 className="font-editorial text-sm font-bold uppercase text-white border-b border-[#202020] pb-2">
                  Section Headings
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-400 mb-1">RAIL SECTION TITLE</label>
                    <input
                      type="text"
                      value={catalogSettings.heading}
                      onChange={(e) => setCatalogSettings({ ...catalogSettings, heading: e.target.value })}
                      className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 mb-1">SUBTITLE BADGE</label>
                    <input
                      type="text"
                      value={catalogSettings.subtitle}
                      onChange={(e) => setCatalogSettings({ ...catalogSettings, subtitle: e.target.value })}
                      className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-gray-400 mb-1">BOTTOM RAIL QUOTE</label>
                    <input
                      type="text"
                      value={catalogSettings.description}
                      onChange={(e) => setCatalogSettings({ ...catalogSettings, description: e.target.value })}
                      className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Suspension Style Selector */}
              <div className="bg-[#0E0E0E] border border-[#262626] rounded-xl p-5 text-xs font-mono space-y-3">
                <h3 className="font-editorial text-sm font-bold uppercase text-white border-b border-[#202020] pb-2">
                  Rail Suspension Style
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label
                    onClick={() => setCatalogSettings({ ...catalogSettings, railStyle: 'curved' })}
                    className={`p-4 rounded border cursor-pointer transition-colors ${
                      catalogSettings.railStyle === 'curved' ? 'border-white bg-[#181818]' : 'border-[#282828] bg-[#101010]'
                    }`}
                  >
                    <div className="font-bold text-white">Curved Hanging Cable (Reference d2.mp4)</div>
                    <div className="text-[11px] text-gray-400 mt-1">Realistic catenary suspension sag with steel cable sheen.</div>
                  </label>

                  <label
                    onClick={() => setCatalogSettings({ ...catalogSettings, railStyle: 'straight' })}
                    className={`p-4 rounded border cursor-pointer transition-colors ${
                      catalogSettings.railStyle === 'straight' ? 'border-white bg-[#181818]' : 'border-[#282828] bg-[#101010]'
                    }`}
                  >
                    <div className="font-bold text-white">Straight Architectural Rod (Reference design.mp4)</div>
                    <div className="text-[11px] text-gray-400 mt-1">Industrial brushed metal rod spanning the catalog track.</div>
                  </label>
                </div>
              </div>

              {/* REORDER PRODUCTS ON RAIL */}
              <div className="bg-[#0E0E0E] border border-[#262626] rounded-xl p-5 text-xs font-mono space-y-3">
                <h3 className="font-editorial text-sm font-bold uppercase text-white border-b border-[#202020] pb-2">
                  Product Sequence Along Rail (Move Left ⇄ Right)
                </h3>
                <p className="text-[11px] text-gray-400">
                  Use the arrows to move articles earlier or later in the horizontal browsing order.
                </p>

                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {products.map((p, idx) => (
                    <div 
                      key={p.id}
                      className="p-3 bg-[#141414] border border-[#252525] rounded flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-5 text-center font-bold text-gray-500">{idx + 1}</span>
                        <div className="w-8 h-9 bg-black rounded flex items-center justify-center p-0.5">
                          {p.frontImage ? (
                            <img src={p.frontImage} alt={p.name} className="max-h-full max-w-full object-contain" />
                          ) : (
                            <span className="text-[8px] text-gray-600">SVG</span>
                          )}
                        </div>
                        <div>
                          <span className="text-white font-bold">{p.name}</span>
                          <span className="text-[10px] text-gray-500 ml-2">₹{p.price}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveProductOrder(idx, 'up')}
                          className="p-1 text-gray-400 hover:text-white disabled:opacity-20"
                          title="Move Earlier"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === products.length - 1}
                          onClick={() => moveProductOrder(idx, 'down')}
                          className="p-1 text-gray-400 hover:text-white disabled:opacity-20"
                          title="Move Later"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================
              SECTION 6: IMAGE REPOSITORY
          ======================================================== */}
          {activeTab === 'images' && (
            <div className="space-y-6 max-w-5xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#202020] pb-4">
                <div>
                  <h2 className="font-editorial text-2xl font-bold uppercase text-white">
                    Image Repository ({imageLibrary.length})
                  </h2>
                  <p className="text-xs font-mono text-gray-400 mt-0.5">
                    Upload garment photography or copy hosted URLs for product cards and banners.
                  </p>
                </div>

                <label className="cursor-pointer px-4 py-2.5 bg-[#C4151C] hover:bg-[#D91B22] text-white text-xs font-mono font-bold uppercase rounded inline-flex items-center gap-2 self-start">
                  <PlusCircle className="w-4 h-4" />
                  <span>{uploadingRepoImage ? 'Uploading...' : 'Upload Photos'}</span>
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploadingRepoImage}
                    className="hidden"
                    onChange={async (e) => {
                      const files = e.target.files ? Array.from(e.target.files) : [];
                      if (files.length === 0) return;
                      try {
                        setUploadingRepoImage(true);
                        await api.uploadPhotos(files);
                        await loadData();
                        notifyAdmin('success', `${files.length} image(s) uploaded to repository.`);
                      } catch (err: any) {
                        notifyAdmin('error', err.message || 'Image upload failed');
                      } finally {
                        setUploadingRepoImage(false);
                        e.target.value = '';
                      }
                    }}
                  />
                </label>
              </div>

              {imageLibrary.length === 0 ? (
                <div className="p-12 text-center bg-[#0E0E0E] border border-[#222] rounded-xl font-mono text-xs text-gray-500">
                  <ImageIcon className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                  <p>No photographs uploaded yet.</p>
                  <button
                    onClick={handleStartAdd}
                    className="mt-3 text-[#C4151C] hover:underline"
                  >
                    Go to Add Article to upload your first T-shirt photo.
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
                  {imageLibrary.map((img) => (
                    <div 
                      key={img.id}
                      className="bg-[#121212] border border-[#262626] rounded-lg p-2 flex flex-col justify-between group"
                    >
                      <div className="w-full h-36 bg-[#070707] rounded flex items-center justify-center overflow-hidden mb-2">
                        <img src={img.url} alt={img.originalName} className="max-h-full max-w-full object-contain" />
                      </div>

                      <div className="text-[10px] font-mono text-gray-400 truncate" title={img.originalName}>
                        {img.originalName}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#1C1C1C] mt-2">
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(img.url);
                            alert(`Copied URL: ${img.url}`);
                          }}
                          className="text-[10px] font-mono text-gray-400 hover:text-white flex items-center gap-1"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Copy URL</span>
                        </button>

                        <button
                          onClick={async () => {
                            if (confirm(`Delete image "${img.originalName}"?`)) {
                              await api.deleteImage(img.filename);
                              loadData();
                            }
                          }}
                          className="text-gray-500 hover:text-red-400"
                          title="Delete file"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ========================================================
              SECTION 7: STORE SETTINGS & CREDENTIALS
          ======================================================== */}
          {activeTab === 'settings' && storeSettings && (
            <div className="space-y-6 max-w-4xl text-xs font-mono">
              <div className="border-b border-[#202020] pb-4">
                <h2 className="font-editorial text-2xl font-bold uppercase text-white">
                  Store &amp; Security Settings
                </h2>
                <p className="text-gray-400 mt-0.5">
                  Update brand information, INR currency rules, and store owner password.
                </p>
              </div>

              {settingsMessage && (
                <div className={`p-3 rounded flex items-center gap-2 ${
                  settingsMessage.type === 'success' ? 'bg-green-950/40 border border-green-800 text-green-300' : 'bg-red-950/40 border border-red-800 text-red-300'
                }`}>
                  {settingsMessage.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  <span>{settingsMessage.text}</span>
                </div>
              )}

              {/* Brand Settings Form */}
              <div className="bg-[#0E0E0E] border border-[#262626] rounded-xl p-6 space-y-4">
                <h3 className="font-editorial text-sm font-bold uppercase text-white border-b border-[#202020] pb-2">
                  Brand Identity
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-400 mb-1">BRAND NAME</label>
                    <input
                      type="text"
                      value={storeSettings.storeName}
                      onChange={(e) => setStoreSettings({ ...storeSettings, storeName: e.target.value })}
                      className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 mb-1">NAVBAR SUBTITLE (UNDER LOGO)</label>
                    <input
                      type="text"
                      value={storeSettings.brandSubtext ?? 'HAUTE STREETWEAR'}
                      onChange={(e) => setStoreSettings({ ...storeSettings, brandSubtext: e.target.value })}
                      placeholder="HAUTE STREETWEAR"
                      className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 mb-1">FREE SHIPPING THRESHOLD (INR ₹)</label>
                    <input
                      type="number"
                      value={storeSettings.freeShippingThreshold}
                      onChange={(e) => setStoreSettings({ ...storeSettings, freeShippingThreshold: Number(e.target.value) })}
                      className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 mb-1">CONCIERGE EMAIL</label>
                    <input
                      type="email"
                      value={storeSettings.contactEmail}
                      onChange={(e) => setStoreSettings({ ...storeSettings, contactEmail: e.target.value })}
                      className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white"
                    />
                  </div>
                </div>

                {/* HERO SUBTEXT & CUSTOMIZATION */}
                <div className="pt-3 border-t border-[#202020] space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-white font-bold tracking-wider uppercase text-[11px]">
                      TEXT VISIBLE BELOW "WEAR YOUR LEGACY" (HERO PARAGRAPH)
                    </label>
                    <span className="text-[10px] text-amber-400 font-mono bg-amber-950/40 border border-amber-800/60 px-2 py-0.5 rounded">
                      Live on Homepage
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={storeSettings.heroDescription ?? 'Premium heavyweight streetwear inspired by ancient discipline, relentless strength, and raw individuality. Engineered in 280–420 GSM custom loopback fabrics.'}
                    onChange={(e) => setStoreSettings({ ...storeSettings, heroDescription: e.target.value })}
                    placeholder="Enter custom paragraph under Wear Your Legacy..."
                    className="w-full bg-[#141414] border border-[#303030] rounded p-3 text-white text-xs leading-relaxed focus:border-[#C4151C] focus:outline-none transition-colors"
                  />
                  <p className="text-[10px] text-gray-500">
                    This text updates the main hero paragraph below "WEAR YOUR LEGACY" across the website immediately.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <div>
                      <label className="block text-gray-400 mb-1 uppercase text-[11px]">HERO MAIN HEADLINE</label>
                      <input
                        type="text"
                        value={storeSettings.heroHeadline ?? 'Wear Your Legacy.'}
                        onChange={(e) => setStoreSettings({ ...storeSettings, heroHeadline: e.target.value })}
                        placeholder="Wear Your Legacy."
                        className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white focus:border-[#C4151C] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 mb-1 uppercase text-[11px]">HERO JAPANESE BADGE</label>
                      <input
                        type="text"
                        value={storeSettings.heroBadgeText ?? 'あなたの遺産を着る'}
                        onChange={(e) => setStoreSettings({ ...storeSettings, heroBadgeText: e.target.value })}
                        placeholder="あなたの遺産を着る"
                        className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white focus:border-[#C4151C] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await api.updateStoreSettings(storeSettings);
                      setSettingsMessage({ type: 'success', text: 'Store and Hero settings updated.' });
                      if (onProductsUpdated) onProductsUpdated();
                    }}
                    className="px-5 py-2 bg-[#C4151C] hover:bg-[#D91B22] text-white font-bold rounded flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Brand &amp; Hero Settings</span>
                  </button>
                </div>
              </div>

              {/* Change Password Form */}
              <div className="bg-[#0E0E0E] border border-[#262626] rounded-xl p-6 space-y-4">
                <div className="flex items-center gap-2 text-white font-bold font-editorial text-sm border-b border-[#202020] pb-2">
                  <ShieldCheck className="w-4 h-4 text-[#C4151C]" />
                  <span>Update Admin Password</span>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setSettingsMessage(null);
                    try {
                      await api.updateCredentials({
                        currentPassword: currPassword,
                        newUsername: newUsername || undefined,
                        newPassword: newPassword || undefined
                      });
                      setCurrPassword('');
                      setNewPassword('');
                      setNewUsername('');
                      setSettingsMessage({ type: 'success', text: 'Admin credentials updated successfully.' });
                    } catch (err: any) {
                      setSettingsMessage({ type: 'error', text: err.message || 'Failed to update credentials' });
                    }
                  }}
                  className="space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-400 mb-1">CURRENT PASSWORD *</label>
                      <input
                        type="password"
                        required
                        value={currPassword}
                        onChange={(e) => setCurrPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-gray-400 mb-1">NEW PASSWORD (MIN 6 CHARACTERS)</label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full bg-[#141414] border border-[#2D2D2D] rounded p-2.5 text-white"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="px-5 py-2 bg-[#202020] hover:bg-[#303030] text-white font-bold rounded border border-[#333]"
                    >
                      Update Password
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* ========================================================
              SECTION 8: PROMOTIONAL COUPONS
          ======================================================== */}
          {activeTab === 'coupons' && <AdminCouponsTab />}

          {/* ========================================================
              SECTION 9: CUSTOMERS DIRECTORY (CRM)
          ======================================================== */}
          {activeTab === 'customers' && <AdminCustomersTab />}

          {/* ========================================================
              SECTION 10: REVIEWS & UGC MODERATION
          ======================================================== */}
          {activeTab === 'reviews' && <AdminReviewsTab />}

          {/* ========================================================
              SECTION 11: ACTIVITY & SECURITY AUDIT LOGS
          ======================================================== */}
          {activeTab === 'audit' && <AdminAuditLogsTab />}
        </main>
      </div>

      {/* ========================================================
          ORDER INVOICE & CUSTOMER DETAILS MODAL
      ======================================================== */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
          <div className="fixed inset-0 -z-10" onClick={() => setSelectedOrder(null)} />

          <div className="relative w-full max-w-3xl bg-[#0D0D0D] border border-[#2B2B2B] rounded-xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-[#222222] flex items-center justify-between bg-[#0A0A0A] shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded bg-[#181818] border border-[#333] flex items-center justify-center">
                  <FileText className="w-4 h-4 text-[#C4151C]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-editorial text-lg font-bold text-white tracking-wider">
                      TAX INVOICE &amp; ORDER SPECIFICATION
                    </span>
                    <span className="text-xs font-mono font-bold text-[#C4151C] bg-[#C4151C]/10 border border-[#C4151C]/30 px-2 py-0.5 rounded">
                      {selectedOrder.orderNumber}
                    </span>
                  </div>
                  <div className="text-[10px] font-mono text-gray-400 mt-0.5">
                    Placed on {new Date(selectedOrder.createdAt).toLocaleString('en-IN', {
                      dateStyle: 'full',
                      timeStyle: 'short'
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setInvoiceOrder(selectedOrder)}
                  className="px-3 py-1.5 bg-[#171717] hover:bg-[#222] border border-[#333] text-gray-300 hover:text-white rounded text-xs font-mono flex items-center gap-1.5 transition-colors"
                  title="Print Official Tax Packing Slip"
                >
                  <Printer className="w-3.5 h-3.5 text-[#C4151C]" />
                  <span className="hidden sm:inline">OFFICIAL INVOICE</span>
                </button>

                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-1.5 text-gray-400 hover:text-white rounded bg-[#171717] hover:bg-[#252525] border border-[#333]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 text-xs font-mono">
              
              {/* Order Status, Payment & Tracking Toolbar */}
              <div className="bg-[#121212] border border-[#242424] p-4 rounded-lg space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400 uppercase text-[10px]">STATUS:</span>
                    <select
                      value={selectedOrder.orderStatus}
                      onChange={(e) => handleUpdateOrderStatus(selectedOrder.id, e.target.value)}
                      disabled={isUpdatingStatus}
                      className="bg-[#1C1C1C] text-white border border-[#3A3A3A] rounded px-3 py-1.5 text-xs font-mono font-bold focus:border-[#C4151C] focus:outline-none"
                    >
                      <option value="placed">Placed</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-gray-400 uppercase text-[10px]">PAYMENT:</span>
                    <select
                      value={selectedOrder.paymentStatus}
                      onChange={(e) => handleUpdateOrderStatus(selectedOrder.id, selectedOrder.orderStatus, undefined, e.target.value)}
                      disabled={isUpdatingStatus}
                      className="bg-[#1C1C1C] text-white border border-[#3A3A3A] rounded px-3 py-1.5 text-xs font-mono font-bold focus:border-[#C4151C] focus:outline-none"
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="cod">COD</option>
                      <option value="refunded">Refunded</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteOrder(selectedOrder.id, selectedOrder.orderNumber)}
                    className="px-3 py-1.5 bg-red-950/30 hover:bg-red-900/50 border border-red-800/50 text-red-300 rounded text-[11px] font-bold uppercase flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-white/[0.06]">
                  <Truck className="w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={editingTrackingNumber}
                    onChange={(e) => setEditingTrackingNumber(e.target.value)}
                    placeholder="Enter Tracking AWB..."
                    className="flex-1 bg-[#1A1A1A] border border-[#333] rounded px-2.5 py-1.5 text-white text-xs font-mono focus:border-[#C4151C] focus:outline-none"
                  />
                  <button
                    onClick={() => handleUpdateOrderStatus(selectedOrder.id, selectedOrder.orderStatus, editingTrackingNumber)}
                    className="px-3 py-1.5 bg-[#C4151C] hover:bg-[#D91B22] text-white text-[10px] rounded uppercase font-bold"
                  >
                    Save Tracking
                  </button>
                </div>
              </div>

              {/* Customer & Shipping Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#121212] border border-[#242424] p-4 rounded-lg space-y-2">
                  <div className="flex items-center gap-2 text-white font-bold pb-2 border-b border-[#222]">
                    <User className="w-4 h-4 text-[#C4151C]" />
                    <span>Customer Details</span>
                  </div>
                  <div>
                    <span className="text-gray-500 text-[10px] block">FULL NAME</span>
                    <span className="text-white font-bold">{selectedOrder.customer.fullName}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 text-[10px] block">PHONE</span>
                    <div className="flex items-center gap-3">
                      <a href={`tel:${selectedOrder.customer.phone}`} className="text-white hover:underline flex items-center gap-1">
                        <Phone className="w-3 h-3 text-gray-400" />
                        <span>{selectedOrder.customer.phone}</span>
                      </a>
                      <a
                        href={`https://wa.me/${selectedOrder.customer.phone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-1.5 py-0.5 rounded font-bold hover:bg-emerald-900"
                      >
                        WhatsApp
                      </a>
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-500 text-[10px] block">EMAIL</span>
                    <a href={`mailto:${selectedOrder.customer.email}`} className="text-gray-300 hover:text-white flex items-center gap-1">
                      <Mail className="w-3 h-3 text-gray-400" />
                      <span>{selectedOrder.customer.email}</span>
                    </a>
                  </div>
                </div>

                <div className="bg-[#121212] border border-[#242424] p-4 rounded-lg space-y-2">
                  <div className="flex items-center gap-2 text-white font-bold pb-2 border-b border-[#222]">
                    <MapPin className="w-4 h-4 text-[#C4151C]" />
                    <span>Delivery Address</span>
                  </div>
                  <div className="text-gray-200 leading-relaxed">
                    <div>{selectedOrder.customer.address}</div>
                    {selectedOrder.customer.apartment && <div className="text-gray-400">{selectedOrder.customer.apartment}</div>}
                    <div className="font-bold text-white mt-1">
                      {selectedOrder.customer.city}, {selectedOrder.customer.state} - {selectedOrder.customer.pincode}
                    </div>
                    <div className="text-gray-500 text-[10px] mt-1">Republic of India</div>
                  </div>
                </div>
              </div>

              {/* Itemized Garments Table */}
              <div className="border border-[#242424] rounded-lg overflow-hidden">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-[#151515] text-gray-400 uppercase text-[10px] tracking-wider border-b border-[#242424]">
                    <tr>
                      <th className="py-2.5 px-3">Garment Article</th>
                      <th className="py-2.5 px-3">Specification</th>
                      <th className="py-2.5 px-3 text-center">Qty</th>
                      <th className="py-2.5 px-3 text-right">Unit Price</th>
                      <th className="py-2.5 px-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1F1F1F]">
                    {selectedOrder.items.map((item, idx) => (
                      <tr key={idx} className="hover:bg-[#121212]">
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-3">
                            {item.thumbnail && (
                              <img
                                src={item.thumbnail}
                                alt={item.title}
                                className="w-10 h-10 rounded object-cover border border-white/10 shrink-0"
                              />
                            )}
                            <div>
                              <div className="font-bold text-white">{item.title}</div>
                              <div className="text-[10px] text-gray-500">{item.product?.categoryName || 'Streetwear'}</div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-3">
                          <span className="inline-block bg-[#1B1B1B] border border-[#2D2D2D] px-2 py-0.5 rounded text-[11px] text-gray-200">
                            Size: <span className="font-bold text-white">{item.size}</span>
                          </span>
                          <span className="ml-1.5 inline-block bg-[#1B1B1B] border border-[#2D2D2D] px-2 py-0.5 rounded text-[11px] text-gray-200">
                            Color: <span className="text-white">{item.color}</span>
                          </span>
                        </td>

                        <td className="py-3 px-3 text-center font-bold text-white">
                          {item.quantity}
                        </td>

                        <td className="py-3 px-3 text-right text-gray-300">
                          ₹{item.price.toLocaleString('en-IN')}
                        </td>

                        <td className="py-3 px-3 text-right font-bold text-white">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Financial Breakdown Summary */}
              <div className="flex justify-end">
                <div className="w-full sm:w-80 bg-[#121212] border border-[#242424] rounded-lg p-4 space-y-2">
                  <div className="flex justify-between text-gray-400">
                    <span>Subtotal:</span>
                    <span className="text-white font-mono">₹{selectedOrder.subtotal.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="flex justify-between text-gray-400">
                    <span>Shipping:</span>
                    <span className="text-emerald-400 font-mono">
                      {selectedOrder.shipping === 0 ? 'FREE EXPRESS' : `₹${selectedOrder.shipping}`}
                    </span>
                  </div>

                  <div className="flex justify-between text-gray-400">
                    <span>GST (12% Included):</span>
                    <span className="text-white font-mono">₹{selectedOrder.tax.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="border-t border-[#262626] pt-2 flex justify-between font-bold text-sm">
                    <span className="text-white">Total Gross Amount:</span>
                    <span className="text-[#C4151C] font-mono text-base">₹{selectedOrder.total.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="pt-2 text-[10px] text-gray-500 flex items-center justify-between border-t border-[#1C1C1C]">
                    <span>Payment Method:</span>
                    <span className="uppercase text-gray-300 font-bold">
                      {selectedOrder.paymentMethod} ({selectedOrder.paymentStatus})
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-[#0A0A0A] border-t border-[#222222] flex items-center justify-between shrink-0">
              <span className="text-[10px] font-mono text-gray-500">
                THE SOUL VASTRA ATELIER • OFFICIAL BRAND INVOICE
              </span>
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-1.5 bg-[#202020] hover:bg-[#2A2A2A] text-white text-xs font-mono rounded border border-[#333]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Official Printable Tax Invoice Modal */}
      <AdminInvoiceModal
        order={invoiceOrder}
        onClose={() => setInvoiceOrder(null)}
      />
    </div>
  );
};
