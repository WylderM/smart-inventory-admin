import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { MovementService } from '../../../core/services/movement.service';
import { Movement } from '../../../core/models/movement.model';
import { MovementDialogComponent } from '../../products/movement-dialog/movement-dialog.component';

@Component({
  selector: 'app-movement-list',
  standalone: true,
  imports: [DatePipe, MatTableModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1>Movimentações</h1>
          <p>Histórico de entradas, saídas e ajustes de estoque</p>
        </div>
        <button mat-flat-button color="primary" (click)="openDialog()">
          <mat-icon>add</mat-icon>
          Nova Movimentação
        </button>
      </div>

      @if (loading()) {
        <div class="loading-overlay">
          <mat-spinner diameter="32" />
          <span>Carregando movimentações...</span>
        </div>
      } @else if (movements().length === 0) {
        <div class="empty-state">
          <mat-icon>swap_horiz</mat-icon>
          <p>Nenhuma movimentação registrada</p>
        </div>
      } @else {
        <table mat-table [dataSource]="movements()" class="movements-table">
          <ng-container matColumnDef="date">
            <th mat-header-cell *matHeaderCellDef>Data</th>
            <td mat-cell *matCellDef="let m">{{ m.createdAt | date:'dd/MM/yyyy HH:mm' }}</td>
          </ng-container>

          <ng-container matColumnDef="product">
            <th mat-header-cell *matHeaderCellDef>Produto</th>
            <td mat-cell *matCellDef="let m">
              <div class="product-cell">
                <span class="product-name">{{ m.productName }}</span>
                <span class="product-sku">{{ m.productSku }}</span>
              </div>
            </td>
          </ng-container>

          <ng-container matColumnDef="type">
            <th mat-header-cell *matHeaderCellDef>Tipo</th>
            <td mat-cell *matCellDef="let m">
              <div [class]="'movement-badge type-' + m.type.toLowerCase()">
                <mat-icon>{{ m.type === 'IN' ? 'add_circle' : m.type === 'OUT' ? 'remove_circle' : 'tune' }}</mat-icon>
                {{ m.type === 'IN' ? 'Entrada' : m.type === 'OUT' ? 'Saída' : 'Ajuste' }}
              </div>
            </td>
          </ng-container>

          <ng-container matColumnDef="quantity">
            <th mat-header-cell *matHeaderCellDef>Qtd</th>
            <td mat-cell *matCellDef="let m">
              <span [class]="m.type === 'IN' ? 'qty-in' : 'qty-out'">
                {{ m.type === 'IN' ? '+' : m.type === 'OUT' ? '-' : '' }}{{ m.quantity }}
              </span>
            </td>
          </ng-container>

          <ng-container matColumnDef="stock">
            <th mat-header-cell *matHeaderCellDef>Estoque</th>
            <td mat-cell *matCellDef="let m">
              <span class="stock-flow">{{ m.previousStock }} → <strong>{{ m.newStock }}</strong></span>
            </td>
          </ng-container>

          <ng-container matColumnDef="reason">
            <th mat-header-cell *matHeaderCellDef>Motivo</th>
            <td mat-cell *matCellDef="let m">{{ m.reason }}</td>
          </ng-container>

          <ng-container matColumnDef="user">
            <th mat-header-cell *matHeaderCellDef>Usuário</th>
            <td mat-cell *matCellDef="let m">{{ m.createdBy }}</td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns;" class="table-row"></tr>
        </table>
      }
    </div>
  `,
  styles: [`
    .movements-table { width: 100%; }

    .product-cell { display: flex; flex-direction: column; }
    .product-name { font-weight: 500; font-size: 14px; }
    .product-sku { font-size: 11px; color: #888; font-family: monospace; }

    .movement-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 13px;
      font-weight: 500;
      &.type-in { color: #16a34a; }
      &.type-out { color: #dc2626; }
      &.type-adjustment { color: #6366f1; }
      mat-icon { font-size: 16px; width: 16px; height: 16px; }
    }

    .qty-in { color: #16a34a; font-weight: 700; }
    .qty-out { color: #dc2626; font-weight: 700; }
    .stock-flow { font-size: 13px; color: #666; }

    .table-row:hover { background: #fafafa; }
  `],
})
export class MovementListComponent implements OnInit {
  private movementService = inject(MovementService);
  private dialog = inject(MatDialog);

  columns = ['date', 'product', 'type', 'quantity', 'stock', 'reason', 'user'];
  loading = signal(true);
  movements = signal<Movement[]>([]);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.movementService.getMovements().subscribe((res) => {
      this.movements.set(res.data);
      this.loading.set(false);
    });
  }

  openDialog(): void {
    const ref = this.dialog.open(MovementDialogComponent, { width: '480px' });
    ref.afterClosed().subscribe((result) => { if (result) this.load(); });
  }
}
