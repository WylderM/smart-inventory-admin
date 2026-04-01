export type StockStatus = 'ok' | 'low' | 'critical' | 'out';

export interface Product {
  id: string;
  sku: string;
  name: string;
  description?: string;
  category: string;
  price: number;
  stockQuantity: number;
  minStockLevel: number;
  unit: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductFilters {
  search?: string;
  category?: string;
  stockStatus?: StockStatus;
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export function getStockStatus(product: Product): StockStatus {
  if (product.stockQuantity === 0) return 'out';
  if (product.stockQuantity <= product.minStockLevel * 0.5) return 'critical';
  if (product.stockQuantity <= product.minStockLevel) return 'low';
  return 'ok';
}
