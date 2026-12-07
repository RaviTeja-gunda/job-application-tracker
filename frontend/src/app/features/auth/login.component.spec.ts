import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { LoginComponent } from './login.component';
import { AuthService } from '../../core/services/auth.service';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let router: Router;

  beforeEach(async () => {
    authServiceSpy = jasmine.createSpyObj('AuthService', ['login']);

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create with invalid empty form', () => {
    expect(component).toBeTruthy();
    expect(component.loginForm.valid).toBeFalse();
  });

  it('should validate email format and required fields', () => {
    component.loginForm.setValue({ email: 'bad-email', password: 'secret' });
    expect(component.loginForm.valid).toBeFalse();

    component.loginForm.setValue({ email: 'alice@example.com', password: 'secret' });
    expect(component.loginForm.valid).toBeTrue();
  });

  it('should call authService.login and navigate to /dashboard on success', () => {
    const navigateSpy = spyOn(router, 'navigate');
    authServiceSpy.login.and.returnValue(of({ token: 'jwt' }));

    component.loginForm.setValue({ email: 'alice@example.com', password: 'secret' });
    component.onSubmit();

    expect(authServiceSpy.login).toHaveBeenCalledWith({
      email: 'alice@example.com',
      password: 'secret'
    });
    expect(navigateSpy).toHaveBeenCalledWith(['/dashboard']);
  });

  it('should display errorMessage when login fails', () => {
    authServiceSpy.login.and.returnValue(
      throwError(() => ({ error: { error: 'Invalid email or password' } }))
    );

    component.loginForm.setValue({ email: 'alice@example.com', password: 'wrong' });
    component.onSubmit();
    fixture.detectChanges();

    expect(component.errorMessage).toBe('Invalid email or password');
    const errorEl = fixture.nativeElement.querySelector('.error');
    expect(errorEl?.textContent).toContain('Invalid email or password');
  });
});
