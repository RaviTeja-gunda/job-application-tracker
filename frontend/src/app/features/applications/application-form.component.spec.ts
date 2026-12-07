import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ApplicationFormComponent } from './application-form.component';
import { ApplicationService } from '../../core/services/application.service';

describe('ApplicationFormComponent', () => {
  let component: ApplicationFormComponent;
  let fixture: ComponentFixture<ApplicationFormComponent>;
  let appServiceSpy: jasmine.SpyObj<ApplicationService>;
  let router: Router;
  let route: ActivatedRoute;

  beforeEach(async () => {
    appServiceSpy = jasmine.createSpyObj('ApplicationService', [
      'getApplication',
      'createApplication',
      'updateApplication'
    ]);

    await TestBed.configureTestingModule({
      imports: [ApplicationFormComponent],
      providers: [
        provideRouter([]),
        { provide: ApplicationService, useValue: appServiceSpy }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
    route = TestBed.inject(ActivatedRoute);
  });

  it('should initialize in create mode when no id route param is present', () => {
    fixture = TestBed.createComponent(ApplicationFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.isEditMode).toBeFalse();
    expect(component.appForm.get('status')?.value).toBe('APPLIED');
    expect(component.appForm.valid).toBeFalse();
  });

  it('should create application and navigate to /applications when valid', () => {
    const navigateSpy = spyOn(router, 'navigate');
    appServiceSpy.createApplication.and.returnValue(of({ id: 10 }));

    fixture = TestBed.createComponent(ApplicationFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.appForm.setValue({
      companyName: 'Initech',
      role: 'Developer',
      location: 'Remote',
      status: 'APPLIED',
      appliedDate: '2026-12-05',
      notes: 'Applied online'
    });
    component.onSubmit();

    expect(appServiceSpy.createApplication).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/applications']);
  });

  it('should load existing application in edit mode and update on submit', () => {
    route.snapshot.params = { id: 42 };
    const navigateSpy = spyOn(router, 'navigate');
    appServiceSpy.getApplication.and.returnValue(of({
      companyName: 'Globex',
      role: 'Java Developer',
      location: 'Austin',
      status: 'INTERVIEW',
      appliedDate: '2026-11-20',
      notes: 'Phone screen'
    }));
    appServiceSpy.updateApplication.and.returnValue(of({ id: 42 }));

    fixture = TestBed.createComponent(ApplicationFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.isEditMode).toBeTrue();
    expect(component.appForm.get('companyName')?.value).toBe('Globex');

    component.appForm.patchValue({ status: 'OFFER' });
    component.onSubmit();

    expect(appServiceSpy.updateApplication).toHaveBeenCalledWith(
      42,
      jasmine.objectContaining({ companyName: 'Globex', status: 'OFFER' })
    );
    expect(navigateSpy).toHaveBeenCalledWith(['/applications']);
  });

  it('should show errorMessage when loading application fails in edit mode', () => {
    route.snapshot.params = { id: 99 };
    appServiceSpy.getApplication.and.returnValue(throwError(() => new Error('Not found')));

    fixture = TestBed.createComponent(ApplicationFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.errorMessage).toBe('Failed to load application data');
  });
});
