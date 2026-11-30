import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../config/api.config';
import { Announcement } from '../models/announcement.model';

/** Service des annonces universitaires. */
@Injectable({ providedIn: 'root' })
export class AnnouncementService {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_URL)}/announcements`;

  private readonly _announcements = signal<Announcement[]>([]);
  readonly announcements = this._announcements.asReadonly();

  /** Nombre d'annonces non lues : affiché dans la Sidebar. */
  readonly unreadCount = computed(() => this._announcements().filter((a) => !a.isRead).length);

  /** GET : les plus récentes d'abord. */
  load(): Observable<Announcement[]> {
    return this.http
      .get<Announcement[]>(`${this.url}?_sort=publishedAt&_order=desc`)
      .pipe(tap((list) => this._announcements.set(list)));
  }

  /** PATCH isRead = true quand l'étudiant ouvre l'annonce. */
  markAsRead(announcement: Announcement): Observable<Announcement> {
    return this.http
      .patch<Announcement>(`${this.url}/${announcement.id}`, { isRead: true })
      .pipe(tap((updated) => this.replaceLocal(updated)));
  }

  private replaceLocal(updated: Announcement): void {
    this._announcements.update((list) => list.map((a) => (a.id === updated.id ? updated : a)));
  }
}
