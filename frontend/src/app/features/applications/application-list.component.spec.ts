import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { ApplicationListComponent } from './application-list.component';
import { ApplicationService } from '../../core/services/application.service';

describe('ApplicationListComponent', () => {
  let component: ApplicationListComponent;
  let fixture: ComponentFixture<ApplicationListComponent>;
  let appServiceSpy: jasmine.SpyObj<ApplicationService>;

  const mockResponse = {
    content: [
      {
        id: 1,
        companyName: 'Acme Corp',
        role: 'Backend Engineer',
        location: 'Remote',
        status: 'APPLIED',
        appliedDate: '2026-12-01'
      }
    ],
    totalElements: 1,
    totalPages: 1
  };

  beforeEach(async () => {
    appServiceSpy = jasmine.createSpyObj('ApplicationService', ['getApplications', 'deleteApplication']);
    appServiceSpy.getApplications.and.returnValue(of(mockResponse));
    appServiceSpy.deleteApplication.and.returnValue(of({}));

    await TestBed.configureTestingModule({
      imports: [ApplicationListComponent],
      providers: [
        provideRouter([]),
        { provide: ApplicationService, useValue: appServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ApplicationListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should load applications on init and render table rows', () => {
    expect(appServiceSpy.getApplications).toHaveBeenCalledWith({ page: 0, size: 10 });
    expect(component.applications.length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('Acme Corp');
  });

  it('should filter by company search query and reset page to 0', () => {
    component.page = 2;
    component.onSearch({ target: { value: 'Globex' } });

    expect(component.page).toBe(0);
    expect(appServiceSpy.getApplications).toHaveBeenCalledWith({
      page: 0,
      size: 10,
      company: 'Globex'
    });
  });

  it('should filter by status and reset page to 0', () => {
    component.page = 1;
    component.onStatusFilter({ target: { value: 'INTERVIEW' } });

    expect(component.page).toBe(0);
    expect(appServiceSpy.getApplications).toHaveBeenCalledWith({
      page: 0,
      size: 10,
      status: 'INTERVIEW'
    });
  });

  it('should delete application when confirmed', () => {
    spyOn(window, 'confirm').and.returnValue(true);

    component.deleteApp(1);

    expect(appServiceSpy.deleteApplication).toHaveBeenCalledWith(1);
    expect(appServiceSpy.getApplications).toHaveBeenCalledTimes(2);
  });

  it('should not delete application when confirmation is cancelled', () => {
    spyOn(window, 'confirm').and.returnValue(false);

    component.deleteApp(1);

    expect(appServiceSpy.deleteApplication).not.toHaveBeenCalled();
  });
});
