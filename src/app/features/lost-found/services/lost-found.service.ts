import { API_URL } from '../../../core/config/api.config';
import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  LostFoundItem,
  LostFoundFilters,
  LostFoundItemInput,
} from '../models/lost-found-item.model';

@Injectable({ providedIn: 'root' })
export class LostFoundService {
  private readonly http = inject(HttpClient);
  private readonly base = `${inject(API_URL)}/lostFoundItems`;

  /** Returns items matching the structured filters (server-side) plus the client-side title/description search. */
  getItems(filters: LostFoundFilters = {}): Observable<LostFoundItem[]> {
    return this.http
      .get<LostFoundItem[]>(this.base, { params: this.buildParams(filters) })
      .pipe(map((items) => this.applySearch(items, filters.search)));
  }

  getItem(id: string): Observable<LostFoundItem> {
    return this.http.get<LostFoundItem>(`${this.base}/${id}`);
  }

  create(item: LostFoundItemInput): Observable<LostFoundItem> {
    const timestamp = new Date().toISOString();
    return this.http.post<LostFoundItem>(this.base, {
      ...item,
      status: item.status ?? 'active',
      createdAt: timestamp,
      updatedAt: timestamp,
    });
  }

  update(id: string, item: Partial<LostFoundItem>): Observable<LostFoundItem> {
    return this.http.patch<LostFoundItem>(`${this.base}/${id}`, {
      ...item,
      updatedAt: new Date().toISOString(),
    });
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  markAsRecovered(id: string): Observable<LostFoundItem> {
    return this.update(id, { status: 'recovered' });
  }

  private buildParams(filters: LostFoundFilters): HttpParams {
    let params = new HttpParams();
    if (filters.category) {
      params = params.set('category', filters.category);
    }
    if (filters.type) {
      params = params.set('type', filters.type);
    }
    if (filters.status) {
      params = params.set('status', filters.status);
    }
    if (filters.location) {
      params = params.set('location_like', filters.location);
    }
    if (filters.dateFrom) {
      params = params.set('date_gte', filters.dateFrom);
    }
    if (filters.dateTo) {
      params = params.set('date_lte', filters.dateTo + 'T23:59:59.999Z');
    }
    if (filters.sort === 'date-desc') {
      params = params.set('_sort', 'date').set('_order', 'desc');
    } else if (filters.sort === 'date-asc') {
      params = params.set('_sort', 'date').set('_order', 'asc');
    } else if (filters.sort === 'title-asc') {
      params = params.set('_sort', 'title').set('_order', 'asc');
    }
    if (filters.studentId) {
      params = params.set('studentId', filters.studentId);
    }
    return params;
  }

  /** Search restricted to title and description only (client-side over server-filtered results). */
  private applySearch(items: LostFoundItem[], search?: string): LostFoundItem[] {
    if (!search) {
      return items;
    }
    const q = search.toLowerCase().trim();
    if (!q) {
      return items;
    }
    return items.filter(
      (item) => item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q),
    );
  }
}
