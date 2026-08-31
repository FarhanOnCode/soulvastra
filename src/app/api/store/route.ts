import { NextResponse } from 'next/server';
import {
  applyStoreCoupon,
  createProduct,
  deleteCategory,
  deleteCollection,
  deleteCoupon,
  deleteProduct,
  deleteReview,
  getAdminProfile,
  getCheckoutConfig,
  getHomepage,
  getOrder,
  getSettings,
  getShipping,
  getStats,
  getStoreInfo,
  getStoreProduct,
  listAllProducts,
  listCategories,
  listCollections,
  listCoupons,
  listCustomers,
  listInventory,
  listOrders,
  listPublishedProducts,
  listReviews,
  updateAdminProfile,
  updateHomepage,
  updateOrderStatus,
  updateProduct,
  updateReview,
  updateSettings,
  updateShipping,
  updateStock,
  updateStoreInfo,
  upsertCategory,
  upsertCollection,
  upsertCoupon,
} from '@/lib/db';

function isAdmin(request: Request) {
  const cookie = request.headers.get('cookie') || '';
  return cookie.includes('admin_mock_session=true') || cookie.includes('demo_session=ADMIN');
}

const PUBLIC_READ = new Set(['products', 'checkout', 'homepage', 'storeInfo']);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const resource = searchParams.get('resource') || 'products';
  if (!PUBLIC_READ.has(resource) && !isAdmin(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (resource === 'products') {
    const publishedOnly = searchParams.get('all') !== '1';
    return NextResponse.json({ data: publishedOnly ? listPublishedProducts() : listAllProducts() });
  }
  if (resource === 'checkout') return NextResponse.json({ data: getCheckoutConfig() });
  if (resource === 'homepage') return NextResponse.json({ data: getHomepage() });
  if (resource === 'storeInfo') return NextResponse.json({ data: getStoreInfo() });
  return NextResponse.json({ error: 'Unknown resource' }, { status: 400 });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const resource = String(body.resource || '');
    const action = String(body.action || 'list');
    const id = body.id ? String(body.id) : '';
    const payload = body.payload || {};

    if (!isAdmin(request) && !(resource === 'coupons' && action === 'apply')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    switch (resource) {
      case 'stats':
        return NextResponse.json({ data: getStats() });
      case 'products': {
        if (action === 'list') return NextResponse.json({ data: listAllProducts() });
        if (action === 'get') {
          const product = getStoreProduct(id);
          if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });
          return NextResponse.json({ data: product });
        }
        if (action === 'create') return NextResponse.json({ data: createProduct(payload) }, { status: 201 });
        if (action === 'update') {
          const product = updateProduct(id, payload);
          if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });
          return NextResponse.json({ data: product });
        }
        if (action === 'delete') {
          if (!deleteProduct(id)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
          return NextResponse.json({ ok: true });
        }
        break;
      }
      case 'orders': {
        if (action === 'list') return NextResponse.json({ data: listOrders() });
        if (action === 'get') {
          const order = getOrder(id);
          if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 });
          return NextResponse.json({ data: order });
        }
        if (action === 'update') {
          const order = updateOrderStatus(id, payload.status);
          if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 });
          return NextResponse.json({ data: order });
        }
        break;
      }
      case 'coupons': {
        if (action === 'list') return NextResponse.json({ data: listCoupons() });
        if (action === 'apply') {
          const result = applyStoreCoupon(payload.code || '', Number(payload.subtotal) || 0, Number(payload.shipping) || 0);
          if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
          return NextResponse.json(result);
        }
        if (action === 'create' || action === 'update') {
          return NextResponse.json({ data: upsertCoupon({ ...payload, id: payload.id || id }) });
        }
        if (action === 'delete') {
          if (!deleteCoupon(id)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
          return NextResponse.json({ ok: true });
        }
        break;
      }
      case 'categories': {
        if (action === 'list') return NextResponse.json({ data: listCategories() });
        if (action === 'create' || action === 'update') return NextResponse.json({ data: upsertCategory({ ...payload, id: payload.id || id }) });
        if (action === 'delete') {
          if (!deleteCategory(id)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
          return NextResponse.json({ ok: true });
        }
        break;
      }
      case 'collections': {
        if (action === 'list') return NextResponse.json({ data: listCollections() });
        if (action === 'create' || action === 'update') return NextResponse.json({ data: upsertCollection({ ...payload, id: payload.id || id }) });
        if (action === 'delete') {
          if (!deleteCollection(id)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
          return NextResponse.json({ ok: true });
        }
        break;
      }
      case 'inventory': {
        if (action === 'list') return NextResponse.json({ data: listInventory() });
        if (action === 'update') {
          const row = updateStock(id, Number(payload.stock_quantity));
          if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });
          return NextResponse.json({ data: row });
        }
        break;
      }
      case 'customers':
        return NextResponse.json({ data: listCustomers() });
      case 'reviews': {
        if (action === 'list') return NextResponse.json({ data: listReviews() });
        if (action === 'update') {
          const review = updateReview(id, payload);
          if (!review) return NextResponse.json({ error: 'Not found' }, { status: 404 });
          return NextResponse.json({ data: review });
        }
        if (action === 'delete') {
          if (!deleteReview(id)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
          return NextResponse.json({ ok: true });
        }
        break;
      }
      case 'settings': {
        if (action === 'list' || action === 'get') return NextResponse.json({ data: getSettings() });
        if (action === 'update') return NextResponse.json({ data: updateSettings(payload) });
        break;
      }
      case 'shipping': {
        if (action === 'list' || action === 'get') return NextResponse.json({ data: getShipping() });
        if (action === 'update') return NextResponse.json({ data: updateShipping(payload) });
        break;
      }
      case 'storeInfo': {
        if (action === 'list' || action === 'get') return NextResponse.json({ data: getStoreInfo() });
        if (action === 'update') return NextResponse.json({ data: updateStoreInfo(payload) });
        break;
      }
      case 'homepage': {
        if (action === 'list' || action === 'get') return NextResponse.json({ data: getHomepage() });
        if (action === 'update') return NextResponse.json({ data: updateHomepage(payload) });
        break;
      }
      case 'profile': {
        if (action === 'list' || action === 'get') return NextResponse.json({ data: getAdminProfile() });
        if (action === 'update') return NextResponse.json({ data: updateAdminProfile(payload) });
        break;
      }
      default:
        return NextResponse.json({ error: 'Unknown resource' }, { status: 400 });
    }

    return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Store request failed' }, { status: 500 });
  }
}
