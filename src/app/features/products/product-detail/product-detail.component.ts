import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { ProductService } from '../../../core/services/product.service';
import { MovementService } from '../../../core/services/movement.service';
import { Product, getStockStatus } from '../../../core/models/product.model';
import { Movement } from '../../../core/models/movement.model';
import { MovementDialogComponent } from '../movement-dialog/movement-dialog.component';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [
    RouterLink, CurrencyPipe, DatePipe,
    MatCardModule, MatButtonModule, MatIconModule,
    MatTableModule, MatProgressSpinnerModule,
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <a mat-button routerLink="/products" class="back-link">
            <mat-icon>arrow_back</mat-icon> Produtos
          </a>
          <h1>{{ product()?.name ?? 'Carregando...' }}</h1>
          <p>{{ product()?.sku }}</p>
        </div>
        @if (product()) {
          <button mat-flat-button color="primary" (click)="openMovement()">
            <mat-icon>swap_horiz</mat-icon>
            Movimentar Estoque
          </button>
        }
      </div>

      @if (loading()) {
        <div class="loading-overlay"><mat-spinner diameter="32" /></div>
      } @else if (product()) {
        <div class="detail-grid">
          <!-- Product Info -->
          <mat-card class="info-card">
            <mat-card-header>
              <mat-card-title>Informações do Produto</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="info-grid">
                <div class="info-item">
                  <span class="info-label">SKU</span>
                  <span class="info-value mono">{{ product()!.sku }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Categoria</span>
                  <span class="info-value">{{ product()!.category }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Preço Unitário</span>
                  <span class="info-value">{{ product()!.price | currency:'BRL' }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Unidade</span>
                  <span class="info-value">{{ product()!.unit }}</span>
                </div>
              </div>
              @if (product()!.description) {
                <p class="description">{{ product()!.description }}</p>
              }
            </mat-card-content>
          </mat-card>

          <!-- Stock Info -->
          <mat-card class="stock-card" [class.stock-alert]="getStatus(product()!) !== 'ok'">
            <mat-card-header>
              <mat-card-title>Situação do Estoque</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="stock-display">
                <div class="stock-number">{{ product()!.stockQuantity }}</div>
                <div class="stock-unit">{{ product()!.unit }} disponíveis</div>
                <span [class]="'badge badge-' + getStatus(product()!)">
                  {{ getStatusLabel(product()!) }}
                </span>
              </div>
              <div class="stock-meta">
                <div>Estoque mínimo: <strong>{{ product()!.minStockLevel }} {{ product()!.unit }}</strong></div>
                <div>Valor total: <strong>{{ product()!.price * product()!.stockQuantity | currency:'BRL' }}</strong></div>
              </div>
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Movement History -->
        <mat-card class="movements-card">
          <mat-card-header>
            <mat-card-title>Histórico de Movimentações</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            @if (movements().length === 0) {
              <div class="empty-state">
                <mat-icon>history</mat-icon>
                <p>Nenhuma movimentação registrada</p>
              </div>
            } @else {
              <table mat-table [dataSource]="movements()">
                <ng-container matColumnDef="date">
                  <th mat-header-cell *matHeaderCellDef>Data</th>
                  <td mat-cell *matCellDef="let m">{{ m.createdAt | date:'dd/MM/yyyy HH:mm' }}</td>
                </ng-container>
                <ng-container matColumnDef="type">
                  <th mat-header-cell *matHeaderCellDef>Tipo</th>
                  <td mat-cell *matCellDef="let m">
                    <span [class]="'movement-type type-' + m.type.toLowerCase()">
                      <mat-icon>{{ m.type === 'IN' ? 'add_circle' : m.type === 'OUT' ? 'remove_circle' : 'tune' }}</mat-icon>
                      {{ m.type === 'IN' ? 'Entrada' : m.type === 'OUT' ? 'Saída' : 'Ajuste' }}
                    </span>
                  </td>
                </ng-container>
                <ng-container matColumnDef="quantity">
                  <th mat-header-cell *matHeaderCellDef>Quantidade</th>
                  <td mat-cell *matCellDef="let m">
                    <span [class]="m.type === 'IN' ? 'qty-in' : 'qty-out'">
                      {{ m.type === 'IN' ? '+' : '' }}{{ m.quantity }}
                    </span>
                  </td>
                </ng-container>
                <ng-container matColumnDef="stock">
                  <th mat-header-cell *matHeaderCellDef>Estoque Resultante</th>
                  <td mat-cell *matCellDef="let m">{{ m.previousStock }} → <strong>{{ m.newStock }}</strong></td>
                </ng-container>
                <ng-container matColumnDef="reason">
                  <th mat-header-cell *matHeaderCellDef>Motivo</th>
                  <td mat-cell *matCellDef="let m">{{ m.reason }}</td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="movementColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: movementColumns;"></tr>
              </table>
            }
          </mat-card-content>
        </mat-card>
      }
    </div>
  `,
  styles: [`
    .back-link { color: #888; font-size: 13px; margin-bottom: 4px; }

    .detail-grid {
      display: grid;
      grid-template-columns: 1fr 320px;
      gap: 16px;
      margin-bottom: 16px;
    }

    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 16px;
    }

    .info-label { font-size: 12px; color: #888; display: block; }
    .info-value { font-size: 15px; font-weight: 500; margin-top: 2px; display: block; }
    .mono { font-family: monospace; }
    .description { color: #666; font-size: 14px; line-height: 1.5; }

    .stock-card { &.stock-alert { border-left: 4px solid #f59e0b; } }

    .stock-display {
      text-align: center;
      padding: 16px 0;
    }

    .stock-number { font-size: 48px; font-weight: 700; color: #1a1a2e; line-height: 1; }
    .stock-unit { color: #888; margin: 4px 0 12px; }

    .stock-meta {
      margin-top: 16px;
      padding-top: 16px;
      border-top: 1px solid #f0f0f0;
      font-size: 13px;
      color: #666;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .movements-card { margin-top: 0; }

    .movement-type {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 13px;
      font-weight: 500;
      &.type-in { color: #16a34a; }
      &.type-out { color: #dc2626; }
      &.type-adjustment { color: #6366f1; }
      mat-icon { font-size: 16px; width: 16px; height: 16px; }
    }

    .qty-in { color: #16a34a; font-weight: 600; }
    .qty-out { color: #dc2626; font-weight: 600; }
  `],
})
export class ProductDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  private movementService = inject(MovementService);
  private dialog = inject(MatDialog);

  loading = signal(true);
  product = signal<Product | null>(null);
  movements = signal<Movement[]>([]);
  movementColumns = ['date', 'type', 'quantity', 'stock', 'reason'];

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.productService.getProduct(id).subscribe((p) => {
      this.product.set(p);
      this.loading.set(false);
    });
    this.movementService.getMovements(1, 20, id).subscribe((res) => {
      this.movements.set(res.data);
    });
  }

  openMovement(): void {
    const ref = this.dialog.open(MovementDialogComponent, {
      width: '480px',
      data: { product: this.product() },
    });
    ref.afterClosed().subscribe((result) => {
      if (result) {
        const id = this.route.snapshot.paramMap.get('id')!;
        this.productService.getProduct(id).subscribe((p) => this.product.set(p));
        this.movementService.getMovements(1, 20, id).subscribe((res) => this.movements.set(res.data));
      }
    });
  }

  getStatus = getStockStatus;

  getStatusLabel(product: Product): string {
    const labels: Record<string, string> = { ok: 'Normal', low: 'Baixo', critical: 'Crítico', out: 'Esgotado' };
    return labels[getStockStatus(product)];
  }
}
