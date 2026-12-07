import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(() => {
    localStorage.clear();
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AuthService,
        { provide: Router, useValue: routerSpy }
      ]
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should login, store token and user in localStorage, and update loggedIn state', () => {
    const mockResponse = {
      token: 'jwt-abc',
      id: 1,
      name: 'Alice',
      email: 'alice@example.com'
    };

    service.login({ email: 'alice@example.com', password: 'secret123' }).subscribe(res => {
      expect(res).toEqual(mockResponse);
    });

    const req = httpMock.expectOne('http://localhost:8080/api/auth/login');
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);

    expect(localStorage.getItem('token')).toBe('jwt-abc');
    expect(service.getUser()).toEqual({ id: 1, name: 'Alice', email: 'alice@example.com' });
    expect(service.hasToken()).toBeTrue();
    expect(service.isLoggedIn()).toBeTrue();
  });

  it('should register a new user via POST', () => {
    const payload = { name: 'Alice', email: 'alice@example.com', password: 'secret123' };

    service.register(payload).subscribe(res => {
      expect(res.message).toBe('User registered successfully');
    });

    const req = httpMock.expectOne('http://localhost:8080/api/auth/register');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ message: 'User registered successfully' });
  });

  it('should logout, clear localStorage, reset loggedIn state, and navigate to /login', () => {
    localStorage.setItem('token', 'jwt-abc');
    localStorage.setItem('user', JSON.stringify({ id: 1, name: 'Alice', email: 'alice@example.com' }));

    service.logout();

    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
    expect(service.hasToken()).toBeFalse();
    expect(service.isLoggedIn()).toBeFalse();
    expect(service.getUser()).toBeNull();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
  });
});
