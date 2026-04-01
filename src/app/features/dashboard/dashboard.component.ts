import { Component, OnInit, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { ProductService, DashboardStats } from '../../core/services/product.service';
import { Product, getStockStatus } from '../../core/models/product.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [MatCardModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule, RouterLink],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Visão geral do estoque</p>
        </div>
        <a mat-flat-button color="primary" routerLink="/products">
          <mat-icon>add</mat-icon>
          Gerenciar Produtos
        </a>
      </div>

      @if (loading()) {
        <div class="loading-overlay">
          <mat-spinner diameter="32" />
          <span>Carregando indicadores...</span>
        </div>
      } @else if (stats()) {
        <!-- Metric Cards -->
        <div class="metrics-grid">
          <div class="metric-card">
            <div class="metric-icon blue"><mat-icon>inventory_2</mat-icon></div>
            <div>
              <div class="metric-label">Total de Produtos</div>
              <div class="metric-value">{{ stats()!.totalProducts }}</div>
            </div>
          </div>
          <div class="metric-card">
            <div class="metric-icon green"><mat-icon>attach_money</mat-icon></div>
            <div>
              <div class="metric-label">Valor em Estoque</div>
              <div class="metric-value">{{ stats()!.totalValue | currency:'BRL':'symbol':'1.0-0' }}</div>
            </div>
          </div>
          <div class="metric-card">
            <div class="metric-icon yellow"><mat-icon>warning</mat-icon></div>
            <div>
              <div class="metric-label">Estoque Baixo</div>
              <div class="metric-value">{{ stats()!.lowStockCount }}</div>
              <div class="metric-sub">produtos abaixo do mínimo</div>
            </div>
          </div>
          <div class="metric-card">
            <div class="metric-icon red"><mat-icon>remove_shopping_cart</mat-icon></div>
            <div>
              <div class="metric-label">Sem Estoque</div>
              <div class="metric-value">{{ stats()!.outOfStockCount }}</div>
              <div class="metric-sub">produtos esgotados</div>
            </div>
          </div>
        </div>

        <!-- Alerts -->
        @if (alertProducts().length > 0) {
          <div class="alert-section">
            <h2 class="section-title">
              <mat-icon class="warn-icon">notifications_active</mat-icon>
              Alertas de Estoque
            </h2>
            <div class="alert-list">
              @for (product of alertProducts(); track product.id) {
                <div class="alert-item" [class.critical]="getStatus(product) === 'critical' || getStatus(product) === 'out'">
                  <div class="alert-info">
                    <span class="alert-sku">{{ product.sku }}</span>
                    <span class="alert-name">{{ product.name }}</span>
                  </div>
                  <div class="alert-stock">
                    <span [class]="'badge badge-' + getStatus(product)">
                      {{ getStatusLabel(product) }}
                    </span>
                    <span class="stock-qty">{{ product.stockQuantity }} {{ product.unit }}</span>
                  </div>
                  <a mat-stroked-button [routerLink]="['/products', product.id]" class="alert-action">
                    Ver produto
                  </a>
                </div>
              }
            </div>
          </div>
        }

        <!-- Categories -->
        <div class="categories-section">
          <h2 class="section-title">Produtos por Categoria</h2>
          <div class="category-grid">
            @for (cat of stats()!.topCategories; track cat.category) {
              <div class="category-card">
                <mat-icon class="cat-icon">category</mat-icon>
                <div class="cat-name">{{ cat.category }}</div>
                <div class="cat-count">{{ cat.count }} produtos</div>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
      margin-bottom: 32px;
    }

    .metric-card {
      background: white;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
      border: 1px solid #f0f0f0;
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .metric-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      &.blue { background: #eff6ff; color: #3b82f6; }
      &.green { background: #f0fdf4; color: #22c55e; }
      &.yellow { background: #fefce8; color: #eab308; }
      &.red { background: #fef2f2; color: #ef4444; }
    }

    .metric-label { font-size: 12px; color: #888; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px; }
    .metric-value { font-size: 26px; font-weight: 700; color: #1a1a2e; margin-top: 4px; }
    .metric-sub { font-size: 11px; color: #aaa; margin-top: 2px; }

    .section-title {
      font-size: 16px;
      font-weight: 600;
      color: #1a1a2e;
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .warn-icon { color: #f59e0b; }

    .alert-section { margin-bottom: 32px; }

    .alert-list {
      background: white;
      border-radius: 12px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
      overflow: hidden;
    }

    .alert-item {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 14px 20px;
      border-bottom: 1px solid #f5f5f5;
      &:last-child { border-bottom: none; }
      &.critical { background: #fff5f5; }
    }

    .alert-info { flex: 1; }
    .alert-sku { font-size: 11px; color: #888; display: block; }
    .alert-name { font-size: 14px; font-weight: 500; color: #1a1a2e; }
    .alert-stock { display: flex; align-items: center; gap: 12px; }
    .stock-qty { font-size: 13px; color: #666; }
    .alert-action { font-size: 12px; }

    .categories-section { margin-bottom: 32px; }

    .category-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
      gap: 12px;
    }

    .category-card {
      background: white;
      border-radius: 12px;
      padding: 20px;
      text-align: center;
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
      border: 1px solid #f0f0f0;
    }

    .cat-icon { color: #6366f1; font-size: 32px; width: 32px; height: 32px; }
    .cat-name { font-weight: 600; margin-top: 8px; font-size: 14px; }
    .cat-count { font-size: 12px; color: #888; margin-top: 4px; }
  `],
})
export class DashboardComponent implements OnInit {
  private productService = inject(ProductService);

  loading = signal(true);
  stats = signal<DashboardStats | null>(null);
  alertProducts = signal<Product[]>([]);

  ngOnInit(): void {
    this.productService.getDashboardStats().subscribe((s) => {
      this.stats.set(s);
      this.loading.set(false);
    });

    this.productService.getProducts({ limit: 100 }).subscribe((res) => {
      const alerts = res.data.filter((p) => {
        const status = getStockStatus(p);
        return status === 'low' || status === 'critical' || status === 'out';
      });
      this.alertProducts.set(alerts);
    });
  }

  getStatus = getStockStatus;

  getStatusLabel(product: Product): string {
    const s = getStockStatus(product);
    const labels: Record<string, string> = { ok: 'Normal', low: 'Baixo', critical: 'Crítico', out: 'Esgotado' };
    return labels[s];
  }
}
