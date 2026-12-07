import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ApplicationService } from './application.service';

describe('ApplicationService', () => {
  let service: ApplicationService;
  let httpMock: HttpTestingController;
  const apiUrl = 'http://localhost:8080/api/applications';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ApplicationService]
    });

    service = TestBed.inject(ApplicationService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch applications with provided query params', () => {
    const mockPage = { content: [], totalElements: 0, totalPages: 0 };

    service.getApplications({ page: 1, size: 10, status: 'APPLIED', company: 'Acme', sort: 'appliedDate,desc' })
      .subscribe(res => expect(res).toEqual(mockPage));

    const req = httpMock.expectOne(r => r.url === apiUrl);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('page')).toBe('1');
    expect(req.request.params.get('size')).toBe('10');
    expect(req.request.params.get('status')).toBe('APPLIED');
    expect(req.request.params.get('company')).toBe('Acme');
    expect(req.request.params.get('sort')).toBe('appliedDate,desc');
    req.flush(mockPage);
  });

  it('should fetch a single application by id', () => {
    const mockApp = { id: 5, companyName: 'Globex' };

    service.getApplication(5).subscribe(res => expect(res).toEqual(mockApp));

    const req = httpMock.expectOne(`${apiUrl}/5`);
    expect(req.request.method).toBe('GET');
    req.flush(mockApp);
  });

  it('should create an application via POST', () => {
    const payload = { companyName: 'Initech', role: 'Developer', status: 'APPLIED', appliedDate: '2026-12-01' };

    service.createApplication(payload).subscribe(res => expect(res.id).toBe(10));

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ id: 10, ...payload });
  });

  it('should update an application via PUT', () => {
    const payload = { companyName: 'Initech', role: 'Senior Dev', status: 'OFFER', appliedDate: '2026-12-01' };

    service.updateApplication(10, payload).subscribe(res => expect(res.status).toBe('OFFER'));

    const req = httpMock.expectOne(`${apiUrl}/10`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(payload);
    req.flush({ id: 10, ...payload });
  });

  it('should delete an application via DELETE', () => {
    service.deleteApplication(10).subscribe();

    const req = httpMock.expectOne(`${apiUrl}/10`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
