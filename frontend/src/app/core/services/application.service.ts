import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApplicationService {
  private apiUrl = `${environment.apiUrl}/applications`;

  constructor(private http: HttpClient) { }

  getApplications(paramsObj: any) {
    let params = new HttpParams();
    if (paramsObj.page) params = params.set('page', paramsObj.page);
    if (paramsObj.size) params = params.set('size', paramsObj.size);
    if (paramsObj.status) params = params.set('status', paramsObj.status);
    if (paramsObj.company) params = params.set('company', paramsObj.company);
    if (paramsObj.sort) params = params.set('sort', paramsObj.sort);

    return this.http.get<any>(this.apiUrl, { params });
  }

  getApplication(id: number) {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  createApplication(data: any) {
    return this.http.post<any>(this.apiUrl, data);
  }

  updateApplication(id: number, data: any) {
    return this.http.put<any>(`${this.apiUrl}/${id}`, data);
  }

  deleteApplication(id: number) {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
