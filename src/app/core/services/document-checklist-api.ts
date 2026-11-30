import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, catchError, of, throwError } from 'rxjs';
import { CurrentUserService } from './current-user.service';
import { API_URL } from '../config/api.config';
import {
  ChecklistProgress,
  ProcedureWithService,
  RequiredDocument,
} from '../models/checklist.model';

@Injectable({ providedIn: 'root' })
export class DocumentChecklistApi {
  private readonly http = inject(HttpClient);
  private readonly users = inject(CurrentUserService);
  private recordId(procedureId: number): string {
    return `${this.users.currentStudentId}-${procedureId}`;
  }
  private readonly baseUrl = inject(API_URL);
  getProcedures(): Observable<ProcedureWithService[]> {
    const params = new HttpParams().set('_expand', 'service');
    return this.http.get<ProcedureWithService[]>(`${this.baseUrl}/procedures`, { params });
  }

  getProcedure(id: number): Observable<ProcedureWithService> {
    const params = new HttpParams().set('_expand', 'service');
    return this.http.get<ProcedureWithService>(`${this.baseUrl}/procedures/${id}`, { params });
  }

  getDocuments(procedureId?: number): Observable<RequiredDocument[]> {
    let params = new HttpParams();
    if (procedureId !== undefined) {
      params = params.set('procedureId', procedureId);
    }
    return this.http.get<RequiredDocument[]>(`${this.baseUrl}/requiredDocuments`, { params });
  }

  getAllProgress(): Observable<ChecklistProgress[]> {
    return this.http.get<ChecklistProgress[]>(`${this.baseUrl}/documentProgress`, {
      params: { studentId: this.users.currentStudentId },
    });
  }

  getProgress(procedureId: number): Observable<ChecklistProgress> {
    return this.http
      .get<ChecklistProgress>(`${this.baseUrl}/documentProgress/${this.recordId(procedureId)}`)
      .pipe(
        catchError((error: HttpErrorResponse) =>
          error.status === 404
            ? of({
                id: this.recordId(procedureId),
                studentId: this.users.currentStudentId,
                procedureId,
                checkedDocumentIds: [],
              })
            : throwError(() => error),
        ),
      );
  }

  /** Upsert: update the record, or create it the first time (json-server answers 404). */
  saveProgress(procedureId: number, checkedDocumentIds: number[]): Observable<ChecklistProgress> {
    const body: ChecklistProgress = {
      id: this.recordId(procedureId),
      studentId: this.users.currentStudentId,
      procedureId,
      checkedDocumentIds,
    };
    return this.http
      .put<ChecklistProgress>(
        `${this.baseUrl}/documentProgress/${this.recordId(procedureId)}`,
        body,
      )
      .pipe(
        catchError((error: HttpErrorResponse) =>
          error.status === 404
            ? this.http.post<ChecklistProgress>(`${this.baseUrl}/documentProgress`, body)
            : throwError(() => error),
        ),
      );
  }
}
