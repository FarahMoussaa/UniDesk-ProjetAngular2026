import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../config/api.config';
import { Procedure, UniversityService } from '../models/service.model';

@Injectable({ providedIn: 'root' })
export class UniversityServiceApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_URL);
  getServices(search = '', category = ''): Observable<UniversityService[]> {
    let params = new HttpParams();
    if (search.trim()) {
      params = params.set('q', search.trim());
    }
    if (category) {
      params = params.set('category', category);
    }
    return this.http.get<UniversityService[]>(`${this.baseUrl}/services`, { params });
  }

  getServiceById(id: number): Observable<UniversityService> {
    return this.http.get<UniversityService>(`${this.baseUrl}/services/${id}`);
  }

  getProceduresByService(serviceId: number): Observable<Procedure[]> {
    const params = new HttpParams().set('serviceId', serviceId);
    return this.http.get<Procedure[]>(`${this.baseUrl}/procedures`, { params });
  }
}
