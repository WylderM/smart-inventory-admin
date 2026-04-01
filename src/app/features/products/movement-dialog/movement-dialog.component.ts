import { Component, inject, signal, Inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MovementService } from '../../../core/services/movement.service';
import { ProductService } from '../../../core/services/product.service';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-movement-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatButtonModule, MatProgressSpinnerModule,
  ],
  template: `
    <h2 mat-dialog-title>Nova Movimentação de Estoque</h2>

    <mat-dialog-content>
      @if (error()) {
        <div class="error-msg">{{ error() }}</div>
      }

      <form [formGroup]="form" class="movement-form">
        @if (!data?.product) {
          <mat-form-field appearance="outline">
            <mat-label>Produto</mat-label>
            <mat-select formControlName="productId">
              @for (p of products(); track p.id) {
                <mat-option [value]="p.id">{{ p.sku }} — {{ p.name }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
        } @else {
          <div class="selected-product">
            <span class="sp-sku">{{ data.product.sku }}</span>
            <span class="sp-name">{{ data.product.name }}</span>
            <span class="sp-stock">Estoque atual: {{ data.product.stockQuantity }} {{ data.product.unit }}</span>
          </div>
        }

        <mat-form-field appearance="outline">
          <mat-label>Tipo de Movimentação</mat-label>
          <mat-select formControlName="type">
            <mat-option value="IN">Entrada</mat-option>
            <mat-option value="OUT">Saída</mat-option>
            <mat-option value="ADJUSTMENT">Ajuste</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Quantidade</mat-label>
          <input matInput type="number" formControlName="quantity" min="1" />
          @if (form.get('quantity')?.hasError('min')) {
            <mat-error>Quantidade deve ser maior que zero</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Motivo / Observação</mat-label>
          <textarea matInput formControlName="reason" rows="3" placeholder="Ex: Compra PO-2024-001, Entrega para setor X..."></textarea>
          @if (form.get('reason')?.hasError('required') && form.get('reason')?.touched) {
            <mat-error>Motivo é obrigatório</mat-error>
          }
        </mat-form-field>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-flat-button color="primary" (click)="onSubmit()" [disabled]="form.invalid || loading()">
        @if (loading()) { <mat-spinner diameter="18" /> } @else { Registrar }
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .movement-form { display: flex; flex-direction: column; gap: 4px; min-width: 400px; padding-top: 8px; }
    mat-form-field { width: 100%; }

    .selected-product {
      background: #f8f9fa;
      border-radius: 8px;
      padding: 12px;
      margin-bottom: 8px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .sp-sku { font-family: monospace; font-size: 12px; color: #888; }
    .sp-name { font-weight: 600; font-size: 15px; }
    .sp-stock { font-size: 13px; color: #666; }

    .error-msg {
      background: #fee2e2;
      color: #dc2626;
      padding: 10px 12px;
      border-radius: 8px;
      font-size: 13px;
      margin-bottom: 8px;
    }
  `],
})
export class MovementDialogComponent {
  private fb = inject(FormBuilder);
  private movementService = inject(MovementService);
  private productService = inject(ProductService);
  private dialogRef = inject(MatDialogRef<MovementDialogComponent>);

  data: { product?: Product } = inject(MAT_DIALOG_DATA) ?? {};

  loading = signal(false);
  error = signal('');
  products = signal<Product[]>([]);

  form = this.fb.group({
    productId: [this.data?.product?.id ?? '', Validators.required],
    type: ['IN', Validators.required],
    quantity: [1, [Validators.required, Validators.min(1)]],
    reason: ['', Validators.required],
  });

  constructor() {
    if (!this.data?.product) {
      this.productService.getProducts({ limit: 100 }).subscribe((res) => this.products.set(res.data));
    }
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.loading.set(true);
    this.error.set('');

    const { productId, type, quantity, reason } = this.form.value;

    this.movementService.createMovement({
      productId: productId!,
      type: type as any,
      quantity: quantity!,
      reason: reason!,
    }).subscribe({
      next: (result) => this.dialogRef.close(result),
      error: (err) => {
        this.error.set(err?.error?.message ?? 'Erro ao registrar movimentação');
        this.loading.set(false);
      },
    });
  }
}
