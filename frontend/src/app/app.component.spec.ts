import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { AuthService } from './core/services/auth.service';

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    authServiceSpy = jasmine.createSpyObj('AuthService', ['isLoggedIn', 'getUser', 'logout']);

    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
  });

  it('should hide navigation bar when user is not logged in', () => {
    authServiceSpy.isLoggedIn.and.returnValue(false);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('nav')).toBeNull();
  });

  it('should show navigation bar with user name and call logout on click', () => {
    authServiceSpy.isLoggedIn.and.returnValue(true);
    authServiceSpy.getUser.and.returnValue({ id: 1, name: 'Alice', email: 'alice@example.com' });
    fixture.detectChanges();

    const nav = fixture.nativeElement.querySelector('nav');
    expect(nav).not.toBeNull();
    expect(nav.textContent).toContain('Hello, Alice');

    const logoutBtn = nav.querySelector('button');
    logoutBtn.click();
    expect(authServiceSpy.logout).toHaveBeenCalled();
  });
});
