import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { DashboardComponent } from './dashboard.component';
import { DashboardService } from '../../core/services/dashboard.service';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let dashboardServiceSpy: jasmine.SpyObj<DashboardService>;

  beforeEach(async () => {
    dashboardServiceSpy = jasmine.createSpyObj('DashboardService', ['getSummary']);
    dashboardServiceSpy.getSummary.and.returnValue(of({
      totalApplications: 5,
      statusCounts: { APPLIED: 3, INTERVIEW: 2, REJECTED: 0, OFFER: 0 }
    }));

    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [{ provide: DashboardService, useValue: dashboardServiceSpy }]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should load summary on init and render stat boxes', () => {
    expect(dashboardServiceSpy.getSummary).toHaveBeenCalled();
    expect(component.summary.totalApplications).toBe(5);

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Total');
    expect(text).toContain('5');
    expect(text).toContain('APPLIED');
    expect(text).toContain('3');
  });
});
