import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { DashboardService } from './dashboard.service';

describe('DashboardService', () => {
  let service: DashboardService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DashboardService]
    });

    service = TestBed.inject(DashboardService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch dashboard summary via GET', () => {
    const mockSummary = {
      totalApplications: 4,
      statusCounts: { APPLIED: 2, INTERVIEW: 1, REJECTED: 1, OFFER: 0 }
    };

    service.getSummary().subscribe(res => {
      expect(res).toEqual(mockSummary);
    });

    const req = httpMock.expectOne('http://localhost:8080/api/dashboard/summary');
    expect(req.request.method).toBe('GET');
    req.flush(mockSummary);
  });
});
