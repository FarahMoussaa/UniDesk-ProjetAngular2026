import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../config/api.config';
import { Student, StudentUpdate } from '../models/student.model';

const CURRENT_STUDENT_ID = 's1';

@Injectable({ providedIn: 'root' })
export class CurrentUserService {
  private readonly http = inject(HttpClient);
  private readonly base = `${inject(API_URL)}/students`;
  readonly currentStudentId = CURRENT_STUDENT_ID;
  readonly student = signal<Student | null>(null);

  /** Returns the connected student (shared auth/contract for all modules). */
  getCurrentStudent(): Observable<Student> {
    return this.http
      .get<Student>(`${this.base}/${CURRENT_STUDENT_ID}`)
      .pipe(tap((student) => this.student.set(student)));
  }

  /** Updates permitted personal information of the connected student. */
  updateStudent(updates: StudentUpdate): Observable<Student> {
    return this.http
      .patch<Student>(`${this.base}/${CURRENT_STUDENT_ID}`, updates)
      .pipe(tap((student) => this.student.set(student)));
  }
}
