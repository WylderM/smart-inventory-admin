import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ProductService } from './product.service';
import { getStockStatus } from '../models/product.model';

describe('ProductService', () => {
  let service: ProductService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProductService],
    });
    service = TestBed.inject(ProductService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return mock products', (done) => {
    service.getProducts().subscribe((result) => {
      expect(result.data.length).toBeGreaterThan(0);
      expect(result.meta.total).toBeGreaterThan(0);
      done();
    });
  });

  it('should filter mock products by search', (done) => {
    service.getProducts({ search: 'notebook' }).subscribe((result) => {
      expect(result.data.every((p) => p.name.toLowerCase().includes('notebook'))).toBeTrue();
      done();
    });
  });
});

describe('getStockStatus', () => {
  it('should return out when stock is 0', () => {
    const product: any = { stockQuantity: 0, minStockLevel: 10 };
    expect(getStockStatus(product)).toBe('out');
  });

  it('should return critical when stock is below 50% of minimum', () => {
    const product: any = { stockQuantity: 2, minStockLevel: 10 };
    expect(getStockStatus(product)).toBe('critical');
  });

  it('should return low when stock is at or below minimum', () => {
    const product: any = { stockQuantity: 8, minStockLevel: 10 };
    expect(getStockStatus(product)).toBe('low');
  });

  it('should return ok when stock is above minimum', () => {
    const product: any = { stockQuantity: 20, minStockLevel: 10 };
    expect(getStockStatus(product)).toBe('ok');
  });
});
