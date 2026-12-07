import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { RegisterComponent } from './register.component';
import { AuthService } from '../../core/services/auth.service';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    authServiceSpy = jasmine.createSpyObj('AuthService', ['register']);

    await TestBed.configureTestingModule({
      imports: [RegisterComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should enforce name, valid email, and minimum 6-character password', () => {
    component.registerForm.setValue({ name: 'Alice', email: 'alice@example.com', password: '123' });
    expect(component.registerForm.valid).toBeFalse();

    component.registerForm.setValue({ name: 'Alice', email: 'alice@example.com', password: 'secret123' });
    expect(component.registerForm.valid).toBeTrue();
  });

  it('should register user, set successMessage, and reset form', () => {
    authServiceSpy.register.and.returnValue(of({ message: 'User registered successfully' }));

    component.registerForm.setValue({ name: 'Alice', email: 'alice@example.com', password: 'secret123' });
    component.onSubmit();

    expect(authServiceSpy.register).toHaveBeenCalledWith({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'secret123'
    });
    expect(component.successMessage).toBe('Registration successful! You can now login.');
    expect(component.registerForm.value).toEqual({ name: null, email: null, password: null });
  });

  it('should join validation/error object values into errorMessage on failure', () => {
    authServiceSpy.register.and.returnValue(
      throwError(() => ({ error: { error: 'Error: Email is already in use!' } }))
    );

    component.registerForm.setValue({ name: 'Alice', email: 'alice@example.com', password: 'secret123' });
    component.onSubmit();

    expect(component.errorMessage).toBe('Error: Email is already in use!');
  });
});
