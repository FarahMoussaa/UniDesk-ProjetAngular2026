import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Student, StudentUpdate } from '../models/student.model';

const API_BASE = 'http://localhost:3000/students';
const CURRENT_STUDENT_ID = 's1';

@Injectable({ providedIn: 'root' })
export class CurrentUserService {
  private readonly http = inject(HttpClient);

  /** Returns the connected student (shared auth/contract for all modules). */
  getCurrentStudent(): Observable<Student> {
    return this.http.get<Student>(`${API_BASE}/${CURRENT_STUDENT_ID}`);
  }

  /** Updates permitted personal information of the connected student. */
  updateStudent(updates: StudentUpdate): Observable<Student> {
    return this.http.patch<Student>(
      `${API_BASE}/${CURRENT_STUDENT_ID}`,
      updates
    );
  }
}