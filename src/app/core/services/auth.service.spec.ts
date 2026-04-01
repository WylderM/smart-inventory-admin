import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [AuthService],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should not be authenticated initially', () => {
    expect(service.isAuthenticated()).toBeFalse();
  });

  it('should store token and user on successful login', () => {
    const mockResponse = {
      accessToken: 'mock-token-123',
      user: { id: '1', name: 'Admin', email: 'admin@test.com', role: 'admin' },
    };

    service.login({ email: 'admin@test.com', password: 'Admin@123' }).subscribe((res) => {
      expect(res.accessToken).toBe('mock-token-123');
      expect(service.isAuthenticated()).toBeTrue();
      expect(service.user()?.email).toBe('admin@test.com');
    });

    const req = httpMock.expectOne((r) => r.url.includes('/auth/login'));
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);
  });

  it('should clear state on logout', () => {
    // Simulate logged in state
    localStorage.setItem('inventory_token', 'some-token');
    localStorage.setItem('inventory_user', JSON.stringify({ id: '1', name: 'Test', email: 'test@test.com', role: 'admin' }));

    service.logout();

    expect(service.isAuthenticated()).toBeFalse();
    expect(service.user()).toBeNull();
    expect(localStorage.getItem('inventory_token')).toBeNull();
  });
});
