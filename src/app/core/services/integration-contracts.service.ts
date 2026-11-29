import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, map } from 'rxjs';
import {
  RequestSummary,
  EventSummary,
  EventRegistration,
  AnnouncementSummary,
} from '../models/dashboard.model';
const API = 'http://localhost:3000';
// Interim read-only adapters for the existing db.json contracts; replace with D1/D2 services when integrated.
@Injectable({ providedIn: 'root' })
export class RequestService {
  private http = inject(HttpClient);
  getMyRequests(studentId: string) {
    return this.http.get<RequestSummary[]>(`${API}/requests`, {
      params: { studentId, _sort: 'submittedAt', _order: 'desc' },
    });
  }
}
@Injectable({ providedIn: 'root' })
export class EventService {
  private http = inject(HttpClient);
  getUpcomingEvents() {
    return this.http.get<EventSummary[]>(`${API}/events`, {
      params: { date_gte: new Date().toISOString(), _sort: 'date', _order: 'asc' },
    });
  }
  getMyRegistrations(studentId: string) {
    return this.http.get<EventRegistration[]>(`${API}/eventRegistrations`, {
      params: { studentId },
    });
  }
}
@Injectable({ providedIn: 'root' })
export class AnnouncementService {
  private http = inject(HttpClient);
  getAnnouncements() {
    return this.http.get<AnnouncementSummary[]>(`${API}/announcements`);
  }
  getUnreadCount(studentId: string) {
    return forkJoin({
      announcements: this.getAnnouncements(),
      reads: this.http.get<{ announcementId: string; studentId: string }[]>(
        `${API}/notificationReads`,
        { params: { studentId } },
      ),
    }).pipe(
      map(
        ({ announcements, reads }) =>
          announcements.filter((a) => !reads.some((r) => r.announcementId === a.id)).length,
      ),
    );
  }
}
