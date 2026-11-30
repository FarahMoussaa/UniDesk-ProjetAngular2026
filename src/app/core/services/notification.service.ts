import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, forkJoin, map, of, tap } from 'rxjs';
import { CurrentUserService } from './current-user.service';
import { API_URL } from '../config/api.config';
import { AppNotification, NotificationType } from '../models/notification.model';

/**
 * Service PARTAGÉ des notifications.
 *
 * `providedIn: 'root'` => Angular crée UNE SEULE instance (singleton) pour toute
 * l'application. La Topbar, la Sidebar et le NotificationCenter injectent donc
 * le même objet et voient les mêmes données : quand on marque une notification
 * comme lue dans le centre, le badge de la Topbar se met à jour tout seul.
 *
 * L'état est stocké dans des "signals" Angular : une valeur réactive qui
 * prévient automatiquement les templates qui la lisent quand elle change.
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly http = inject(HttpClient);
  private readonly users = inject(CurrentUserService);
  private readonly url = `${inject(API_URL)}/notifications`;

  /** État privé modifiable seulement par le service... */
  private readonly _notifications = signal<AppNotification[]>([]);

  /** ...exposé en lecture seule aux composants. */
  readonly notifications = this._notifications.asReadonly();

  /** Valeur dérivée : recalculée automatiquement quand la liste change. */
  readonly unreadCount = computed(() => this._notifications().filter((n) => !n.isRead).length);

  /** GET : charge toutes les notifications, les plus récentes d'abord. */
  load(): Observable<AppNotification[]> {
    return this.http
      .get<AppNotification[]>(this.url, {
        params: { studentId: this.users.currentStudentId, _sort: 'createdAt', _order: 'desc' },
      })
      .pipe(tap((list) => this._notifications.set(list)));
  }

  /** POST : crée une notification (appelé par EventService après une inscription). */
  create(
    type: NotificationType,
    title: string,
    message: string,
    link: string | null = null,
  ): Observable<AppNotification> {
    const notification: AppNotification = {
      studentId: this.users.currentStudentId,
      type,
      title,
      message,
      link,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    return this.http
      .post<AppNotification>(this.url, notification)
      .pipe(tap((created) => this._notifications.update((list) => [created, ...list])));
  }

  /** PATCH : ne modifie que le champ isRead. */
  markAsRead(notification: AppNotification): Observable<AppNotification> {
    if (notification.isRead) return of(notification);
    return this.http
      .patch<AppNotification>(`${this.url}/${notification.id}`, { isRead: true })
      .pipe(tap((updated) => this.replaceLocal(updated)));
  }

  /** Plusieurs PATCH en parallèle grâce à forkJoin (attend la fin de toutes les requêtes). */
  markAllAsRead(): Observable<AppNotification[]> {
    const unread = this._notifications().filter((n) => !n.isRead);
    if (unread.length === 0) return of([]);
    return forkJoin(unread.map((n) => this.markAsRead(n)));
  }

  /** DELETE : supprime puis retire de la liste locale. */
  delete(notification: AppNotification): Observable<void> {
    return this.http.delete<void>(`${this.url}/${notification.id}`).pipe(
      tap(() => this._notifications.update((list) => list.filter((n) => n.id !== notification.id))),
      map(() => undefined),
    );
  }

  private replaceLocal(updated: AppNotification): void {
    this._notifications.update((list) => list.map((n) => (n.id === updated.id ? updated : n)));
  }
}
