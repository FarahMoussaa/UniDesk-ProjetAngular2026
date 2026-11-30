import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, map, switchMap, tap } from 'rxjs';
import { API_URL } from '../config/api.config';
import { CampusEvent } from '../models/event.model';
import { Registration, RegistrationFormValue } from '../models/registration.model';
import { CurrentUserService } from './current-user.service';
import { NotificationService } from './notification.service';

/** Inscription + événement associé (obtenu avec `_expand=event` de JSON Server). */
export type RegistrationWithEvent = Registration & { event: CampusEvent };

export interface EventFilters {
  search?: string;
  category?: string;
}

/**
 * Service des événements et des inscriptions.
 * Il centralise TOUS les appels HTTP de Campus Life : les composants ne
 * connaissent pas l'URL du serveur, ils appellent seulement ces méthodes.
 */
@Injectable({ providedIn: 'root' })
export class EventService {
  private readonly http = inject(HttpClient);
  private readonly users = inject(CurrentUserService);
  // Un service peut en injecter un autre : ici pour créer une notification après une inscription.
  private readonly notificationService = inject(NotificationService);

  private readonly eventsUrl = `${inject(API_URL)}/events`;
  private readonly registrationsUrl = `${inject(API_URL)}/registrations`;

  /** Ids des événements auxquels l'étudiant est inscrit (partagé : EventCard, Sidebar, MyEvents). */
  private readonly _myEventIds = signal<number[]>([]);
  readonly myEventIds = this._myEventIds.asReadonly();
  readonly myEventsCount = computed(() => this._myEventIds().length);

  // ---------------------------------------------------------------- Événements

  /** GET /events avec filtres optionnels (q = recherche plein texte de JSON Server). */
  getEvents(filters: EventFilters = {}): Observable<CampusEvent[]> {
    let params = new HttpParams().set('_sort', 'startDate').set('_order', 'asc');
    if (filters.search?.trim()) params = params.set('q', filters.search.trim());
    if (filters.category) params = params.set('category', filters.category);
    return this.http.get<CampusEvent[]>(this.eventsUrl, { params });
  }

  /** GET /events/:id */
  getEventById(id: number): Observable<CampusEvent> {
    return this.http.get<CampusEvent>(`${this.eventsUrl}/${id}`);
  }

  /** PATCH : inverse uniquement le champ isFavorite. */
  toggleFavorite(event: CampusEvent): Observable<CampusEvent> {
    return this.http.patch<CampusEvent>(`${this.eventsUrl}/${event.id}`, {
      isFavorite: !event.isFavorite,
    });
  }

  // -------------------------------------------------------------- Inscriptions

  /** GET des inscriptions de l'étudiant connecté, avec l'événement lié. */
  getMyRegistrations(): Observable<RegistrationWithEvent[]> {
    const params = new HttpParams()
      .set('userId', this.users.currentStudentId)
      .set('_expand', 'event');
    return this.http
      .get<RegistrationWithEvent[]>(this.registrationsUrl, { params })
      .pipe(tap((list) => this._myEventIds.set(list.map((r) => r.eventId))));
  }

  /** Recharge uniquement le compteur partagé (appelé au démarrage de l'application). */
  refreshMyEventIds(): Observable<number[]> {
    return this.getMyRegistrations().pipe(map((list) => list.map((r) => r.eventId)));
  }

  isRegistered(eventId: number): boolean {
    return this._myEventIds().includes(eventId);
  }

  /** Vérifie côté serveur si cet email est déjà inscrit à l'événement (validateur asynchrone). */
  emailAlreadyRegistered(eventId: number, email: string): Observable<boolean> {
    const params = new HttpParams()
      .set('eventId', eventId)
      .set('email', email.trim().toLowerCase());
    return this.http
      .get<Registration[]>(this.registrationsUrl, { params })
      .pipe(map((list) => list.length > 0));
  }

  /**
   * Inscription en 3 requêtes enchaînées avec switchMap :
   *   1. POST   /registrations         -> crée l'inscription
   *   2. PATCH  /events/:id            -> +1 participant
   *   3. POST   /notifications         -> notification de confirmation
   * switchMap attend la réponse de la requête précédente avant de lancer la suivante.
   */
  register(event: CampusEvent, form: RegistrationFormValue): Observable<Registration> {
    const registration: Registration = {
      ...form,
      email: form.email.trim().toLowerCase(),
      eventId: event.id,
      userId: this.users.currentStudentId,
      createdAt: new Date().toISOString(),
    };

    return this.http.post<Registration>(this.registrationsUrl, registration).pipe(
      switchMap((created) =>
        this.http
          .patch<CampusEvent>(`${this.eventsUrl}/${event.id}`, {
            registeredCount: event.registeredCount + 1,
          })
          .pipe(map(() => created)),
      ),
      switchMap((created) =>
        this.notificationService
          .create(
            'event',
            'Registration confirmed',
            `Your registration for "${event.title}" is confirmed.`,
            `/campus-life/events/${event.id}`,
          )
          .pipe(map(() => created)),
      ),
      tap(() => this._myEventIds.update((ids) => [...ids, event.id])),
    );
  }

  /** Annulation : DELETE de l'inscription puis PATCH du compteur (-1). */
  cancelRegistration(registration: RegistrationWithEvent): Observable<void> {
    const event = registration.event;
    return this.http.delete<void>(`${this.registrationsUrl}/${registration.id}`).pipe(
      switchMap(() =>
        this.http.patch<CampusEvent>(`${this.eventsUrl}/${event.id}`, {
          registeredCount: Math.max(event.registeredCount - 1, 0),
        }),
      ),
      switchMap(() =>
        this.notificationService.create(
          'event',
          'Registration cancelled',
          `Your registration for "${event.title}" has been cancelled.`,
          `/campus-life/events/${event.id}`,
        ),
      ),
      tap(() => this._myEventIds.update((ids) => ids.filter((id) => id !== event.id))),
      map(() => undefined),
    );
  }
}
