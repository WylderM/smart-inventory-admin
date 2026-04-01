import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Movement, CreateMovementRequest } from '../models/movement.model';
import { PaginatedResult } from '../models/product.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class MovementService {
  private readonly base = `${environment.apiUrl}/movements`;

  constructor(private http: HttpClient) {}

  getMovements(page = 1, limit = 20, productId?: string): Observable<PaginatedResult<Movement>> {
    if (environment.useMock) {
      const data = productId ? MOCK_MOVEMENTS.filter((m) => m.productId === productId) : MOCK_MOVEMENTS;
      return of({ data, meta: { total: data.length, page, limit, totalPages: 1 } });
    }
    return this.http.get<PaginatedResult<Movement>>(this.base, {
      params: { page, limit, ...(productId ? { productId } : {}) },
    });
  }

  createMovement(request: CreateMovementRequest): Observable<Movement> {
    if (environment.useMock) {
      const mock: Movement = {
        id: Date.now().toString(),
        productId: request.productId,
        productName: 'Mock Product',
        productSku: 'MOCK-001',
        type: request.type,
        quantity: request.quantity,
        previousStock: 10,
        newStock: request.type === 'IN' ? 10 + request.quantity : 10 - request.quantity,
        reason: request.reason,
        createdBy: 'Admin',
        createdAt: new Date().toISOString(),
      };
      return of(mock);
    }
    return this.http.post<Movement>(this.base, request);
  }
}

const MOCK_MOVEMENTS: Movement[] = [
  { id: '1', productId: '1', productName: 'Notebook Dell Latitude 5540', productSku: 'NB-001', type: 'IN', quantity: 5, previousStock: 7, newStock: 12, reason: 'Compra PO-2024-001', createdBy: 'Admin', createdAt: '2024-03-10T10:00:00Z' },
  { id: '2', productId: '2', productName: 'Monitor LG 27" 4K', productSku: 'MN-001', type: 'OUT', quantity: 2, previousStock: 5, newStock: 3, reason: 'Entrega para TI - Sala 3', createdBy: 'Admin', createdAt: '2024-03-11T14:30:00Z' },
  { id: '3', productId: '3', productName: 'Teclado Mecânico Logitech', productSku: 'KB-001', type: 'OUT', quantity: 3, previousStock: 3, newStock: 0, reason: 'Distribuição para novos colaboradores', createdBy: 'Admin', createdAt: '2024-03-12T09:15:00Z' },
  { id: '4', productId: '4', productName: 'Mouse MX Master 3', productSku: 'MS-001', type: 'IN', quantity: 10, previousStock: 15, newStock: 25, reason: 'Reposição de estoque', createdBy: 'Admin', createdAt: '2024-03-13T11:00:00Z' },
  { id: '5', productId: '5', productName: 'Headset Jabra Evolve2', productSku: 'HD-001', type: 'ADJUSTMENT', quantity: -1, previousStock: 3, newStock: 2, reason: 'Ajuste por avaria', createdBy: 'Admin', createdAt: '2024-03-14T16:00:00Z' },
];
