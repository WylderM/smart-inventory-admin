import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { CurrencyPipe } from '@angular/common';
import { ProductService } from '../../../core/services/product.service';
import { Product, getStockStatus } from '../../../core/models/product.model';
import { MovementDialogComponent } from '../movement-dialog/movement-dialog.component';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    ReactiveFormsModule, RouterLink, CurrencyPipe,
    MatTableModule, MatPaginatorModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatButtonModule,
    MatIconModule, MatProgressSpinnerModule,
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1>Produtos</h1>
          <p>Gestão de itens e estoque</p>
        </div>
        <button mat-flat-button color="primary" (click)="openMovementDialog()">
          <mat-icon>swap_horiz</mat-icon>
          Nova Movimentação
        </button>
      </div>

      <!-- Filters -->
      <div class="filters-bar">
        <mat-form-field appearance="outline" class="search-field">
          <mat-label>Buscar produto</mat-label>
          <input matInput [formControl]="searchCtrl" placeholder="Nome ou SKU..." />
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>

        <mat-form-field appearance="outline" class="filter-field">
          <mat-label>Categoria</mat-label>
          <mat-select [formControl]="categoryCtrl">
            <mat-option value="">Todas</mat-option>
            @for (cat of categories(); track cat) {
              <mat-option [value]="cat">{{ cat }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline" class="filter-field">
          <mat-label>Status de Estoque</mat-label>
          <mat-select [formControl]="stockStatusCtrl">
            <mat-option value="">Todos</mat-option>
            <mat-option value="ok">Normal</mat-option>
            <mat-option value="low">Baixo</mat-option>
            <mat-option value="critical">Crítico</mat-option>
            <mat-option value="out">Esgotado</mat-option>
          </mat-select>
        </mat-form-field>
      </div>

      <!-- Table -->
      @if (loading()) {
        <div class="loading-overlay">
          <mat-spinner diameter="32" />
          <span>Carregando produtos...</span>
        </div>
      } @else if (products().length === 0) {
        <div class="empty-state">
          <mat-icon>inventory_2</mat-icon>
          <p>Nenhum produto encontrado</p>
        </div>
      } @else {
        <table mat-table [dataSource]="products()" class="product-table">
          <ng-container matColumnDef="sku">
            <th mat-header-cell *matHeaderCellDef>SKU</th>
            <td mat-cell *matCellDef="let p">
              <span class="sku-badge">{{ p.sku }}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Produto</th>
            <td mat-cell *matCellDef="let p">
              <a [routerLink]="['/products', p.id]" class="product-link">{{ p.name }}</a>
              <div class="product-category">{{ p.category }}</div>
            </td>
          </ng-container>

          <ng-container matColumnDef="price">
            <th mat-header-cell *matHeaderCellDef>Preço</th>
            <td mat-cell *matCellDef="let p">{{ p.price | currency:'BRL' }}</td>
          </ng-container>

          <ng-container matColumnDef="stock">
            <th mat-header-cell *matHeaderCellDef>Estoque</th>
            <td mat-cell *matCellDef="let p">
              <div class="stock-cell">
                <span class="stock-qty">{{ p.stockQuantity }} {{ p.unit }}</span>
                <span class="stock-min">mín: {{ p.minStockLevel }}</span>
              </div>
            </td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let p">
              <span [class]="'badge badge-' + getStatus(p)">{{ getStatusLabel(p) }}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef></th>
            <td mat-cell *matCellDef="let p">
              <button mat-icon-button [routerLink]="['/products', p.id]" title="Ver detalhes">
                <mat-icon>chevron_right</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="table-row"></tr>
        </table>

        <mat-paginator
          [length]="total()"
          [pageSize]="pageSize"
          [pageSizeOptions]="[10, 20, 50]"
          (page)="onPageChange($event)"
          showFirstLastButtons
        />
      }
    </div>
  `,
  styles: [`
    .filters-bar {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 16px;
      background: white;
      padding: 16px;
      border-radius: 12px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    }

    .search-field { flex: 1; min-width: 200px; }
    .filter-field { width: 180px; }

    .product-table { width: 100%; }

    .sku-badge {
      font-family: monospace;
      font-size: 12px;
      background: #f3f4f6;
      padding: 2px 8px;
      border-radius: 4px;
      color: #374151;
    }

    .product-link {
      color: #1a1a2e;
      text-decoration: none;
      font-weight: 500;
      &:hover { color: #6366f1; }
    }

    .product-category { font-size: 12px; color: #888; margin-top: 2px; }

    .stock-cell { display: flex; flex-direction: column; }
    .stock-qty { font-weight: 500; }
    .stock-min { font-size: 11px; color: #aaa; }

    .table-row:hover { background: #fafafa; }

    mat-paginator { background: white; border-top: 1px solid #f0f0f0; }
  `],
})
export class ProductListComponent implements OnInit {
  private productService = inject(ProductService);
  private dialog = inject(MatDialog);

  displayedColumns = ['sku', 'name', 'price', 'stock', 'status', 'actions'];
  loading = signal(true);
  products = signal<Product[]>([]);
  total = signal(0);
  categories = signal<string[]>([]);

  pageSize = 20;
  currentPage = 1;

  searchCtrl = new FormControl('');
  categoryCtrl = new FormControl('');
  stockStatusCtrl = new FormControl('');

  ngOnInit(): void {
    this.loadProducts();
    this.productService.getCategories().subscribe((cats) => this.categories.set(cats));

    this.searchCtrl.valueChanges.pipe(debounceTime(400), distinctUntilChanged()).subscribe(() => {
      this.currentPage = 1;
      this.loadProducts();
    });

    this.categoryCtrl.valueChanges.subscribe(() => { this.currentPage = 1; this.loadProducts(); });
    this.stockStatusCtrl.valueChanges.subscribe(() => { this.currentPage = 1; this.loadProducts(); });
  }

  loadProducts(): void {
    this.loading.set(true);
    this.productService.getProducts({
      search: this.searchCtrl.value || undefined,
      category: this.categoryCtrl.value || undefined,
      stockStatus: (this.stockStatusCtrl.value as any) || undefined,
      page: this.currentPage,
      limit: this.pageSize,
    }).subscribe((res) => {
      this.products.set(res.data);
      this.total.set(res.meta.total);
      this.loading.set(false);
    });
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadProducts();
  }

  openMovementDialog(): void {
    const ref = this.dialog.open(MovementDialogComponent, { width: '480px' });
    ref.afterClosed().subscribe((result) => {
      if (result) this.loadProducts();
    });
  }

  getStatus = getStockStatus;

  getStatusLabel(product: Product): string {
    const labels: Record<string, string> = { ok: 'Normal', low: 'Baixo', critical: 'Crítico', out: 'Esgotado' };
    return labels[getStockStatus(product)];
  }
}
