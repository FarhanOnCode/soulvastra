import { Product } from '../types';

export function isProductOutOfStock(product: Product): boolean {
  if (product.isOutOfStock) return true;
  if ((product.stock ?? 0) <= 0) return true;
  const sizes = product.sizes || [];
  if (sizes.length > 0 && product.outOfStockSizes) {
    return sizes.every((s) => product.outOfStockSizes!.includes(s));
  }
  return false;
}

export function isSizeBlocked(product: Product, size: string): boolean {
  if (isProductOutOfStock(product)) return true;
  if (product.outOfStockSizes?.includes(size)) return true;
  if (product.sizeStock && product.sizeStock[size] !== undefined && product.sizeStock[size] <= 0) {
    return true;
  }
  return false;
}

export function getFirstAvailableSize(product: Product): string {
  const sizes = product.sizes && product.sizes.length > 0 ? product.sizes : ['S', 'M', 'L', 'XL', 'XXL'];
  const firstOpen = sizes.find((sz) => !isSizeBlocked(product, sz));
  return firstOpen || sizes[1] || sizes[0] || 'L';
}
