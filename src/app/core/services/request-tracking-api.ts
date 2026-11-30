import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, finalize, tap } from 'rxjs';

import { CurrentUserService } from './current-user.service';
import { API_URL } from '../config/api.config';
import { AdministrativeRequest, NewRequestPayload } from '../models/request.model';

@Injectable({ providedIn: 'root' })
export class RequestTrackingApi {
  private readonly http = inject(HttpClient);
  private readonly users = inject(CurrentUserService);
  private readonly url = `${inject(API_URL)}/requests`;

  // Private writable state, public read-only view: only this service can change it.
  private readonly _requests = signal<AdministrativeRequest[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal(false);

  readonly requests = this._requests.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  /** Loads all requests into the `requests` signal. */
  loadRequests(): void {
    this._loading.set(true);
    this._error.set(false);

    this.getMyRequests()
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (list) => this._requests.set(list),
        error: () => this._error.set(true),
      });
  }

  getMyRequests(): Observable<AdministrativeRequest[]> {
    return this.http.get<AdministrativeRequest[]>(this.url, {
      params: { studentId: this.users.currentStudentId, _sort: 'createdAt', _order: 'desc' },
    });
  }

  getRequest(id: number): Observable<AdministrativeRequest> {
    return this.http.get<AdministrativeRequest>(`${this.url}/${id}`);
  }

  createRequest(payload: NewRequestPayload): Observable<AdministrativeRequest> {
    return this.http
      .post<AdministrativeRequest>(this.url, { ...payload, studentId: this.users.currentStudentId })
      .pipe(tap((created) => this._requests.update((list) => [created, ...list])));
  }

  updateRequest(
    id: number,
    patch: Partial<AdministrativeRequest>,
  ): Observable<AdministrativeRequest> {
    return this.http
      .patch<AdministrativeRequest>(`${this.url}/${id}`, patch)
      .pipe(
        tap((updated) =>
          this._requests.update((list) => list.map((r) => (r.id === updated.id ? updated : r))),
        ),
      );
  }
}
