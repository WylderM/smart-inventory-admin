import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Product, ProductFilters, PaginatedResult } from '../models/product.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly base = `${environment.apiUrl}/products`;

  constructor(private http: HttpClient) {}

  getProducts(filters: ProductFilters = {}): Observable<PaginatedResult<Product>> {
    if (environment.useMock) return of(this.getMockProducts(filters));

    let params = new HttpParams();
    if (filters.search) params = params.set('search', filters.search);
    if (filters.category) params = params.set('category', filters.category);
    if (filters.page) params = params.set('page', filters.page.toString());
    if (filters.limit) params = params.set('limit', filters.limit.toString());

    return this.http.get<PaginatedResult<Product>>(this.base, { params });
  }

  getProduct(id: string): Observable<Product> {
    if (environment.useMock) {
      const p = MOCK_PRODUCTS.find((x) => x.id === id);
      return of(p!);
    }
    return this.http.get<Product>(`${this.base}/${id}`);
  }

  createProduct(data: Partial<Product>): Observable<Product> {
    return this.http.post<Product>(this.base, data);
  }

  updateProduct(id: string, data: Partial<Product>): Observable<Product> {
    return this.http.patch<Product>(`${this.base}/${id}`, data);
  }

  getCategories(): Observable<string[]> {
    if (environment.useMock) return of(['Eletrônicos', 'Periféricos', 'Mobiliário', 'Suprimentos']);
    return this.http.get<string[]>(`${this.base}/categories`);
  }

  getDashboardStats(): Observable<DashboardStats> {
    if (environment.useMock) return of(MOCK_STATS);
    return this.http.get<DashboardStats>(`${environment.apiUrl}/dashboard/inventory`);
  }

  private getMockProducts(filters: ProductFilters): PaginatedResult<Product> {
    let data = [...MOCK_PRODUCTS];
    if (filters.search) {
      const s = filters.search.toLowerCase();
      data = data.filter((p) => p.name.toLowerCase().includes(s) || p.sku.toLowerCase().includes(s));
    }
    if (filters.category) {
      data = data.filter((p) => p.category === filters.category);
    }
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;
    const total = data.length;
    const sliced = data.slice((page - 1) * limit, page * limit);
    return { data: sliced, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }
}

export interface DashboardStats {
  totalProducts: number;
  totalValue: number;
  lowStockCount: number;
  outOfStockCount: number;
  topCategories: { category: string; count: number }[];
}

const MOCK_PRODUCTS: Product[] = [
  { id: '1', sku: 'NB-001', name: 'Notebook Dell Latitude 5540', description: 'Notebook empresarial i7 16GB', category: 'Eletrônicos', price: 4500, stockQuantity: 12, minStockLevel: 5, unit: 'un', isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: '2', sku: 'MN-001', name: 'Monitor LG 27" 4K', description: 'Monitor UHD IPS', category: 'Eletrônicos', price: 2200, stockQuantity: 3, minStockLevel: 5, unit: 'un', isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: '3', sku: 'KB-001', name: 'Teclado Mecânico Logitech', description: 'Switch Cherry MX Red', category: 'Periféricos', price: 450, stockQuantity: 0, minStockLevel: 10, unit: 'un', isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: '4', sku: 'MS-001', name: 'Mouse MX Master 3', description: 'Mouse sem fio ergonômico', category: 'Periféricos', price: 380, stockQuantity: 25, minStockLevel: 10, unit: 'un', isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: '5', sku: 'HD-001', name: 'Headset Jabra Evolve2', description: 'Headset USB com ANC', category: 'Periféricos', price: 890, stockQuantity: 2, minStockLevel: 5, unit: 'un', isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: '6', sku: 'CH-001', name: 'Cadeira Ergonômica Herman Miller', description: 'Cadeira de escritório premium', category: 'Mobiliário', price: 3200, stockQuantity: 8, minStockLevel: 3, unit: 'un', isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: '7', sku: 'PP-001', name: 'Papel A4 Resma 500fls', description: 'Papel sulfite 75g', category: 'Suprimentos', price: 28, stockQuantity: 150, minStockLevel: 50, unit: 'resma', isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: '8', sku: 'NB-002', name: 'Notebook Lenovo ThinkPad X1', description: 'Ultrabook i5 8GB', category: 'Eletrônicos', price: 3800, stockQuantity: 6, minStockLevel: 5, unit: 'un', isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
];

const MOCK_STATS: DashboardStats = {
  totalProducts: 8,
  totalValue: 142600,
  lowStockCount: 3,
  outOfStockCount: 1,
  topCategories: [
    { category: 'Eletrônicos', count: 3 },
    { category: 'Periféricos', count: 3 },
    { category: 'Mobiliário', count: 1 },
    { category: 'Suprimentos', count: 1 },
  ],
};
