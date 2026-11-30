import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  CalendarDays,
  CalendarX2,
  Heart,
  LucideAngularModule,
  MapPin,
  Ticket,
} from 'lucide-angular';
import { CampusEvent, getEventStatus } from '../../../core/models/event.model';
import { EventService, RegistrationWithEvent } from '../../../core/services/event.service';
import { ConfirmDialog } from '../../../shared/components/confirm-dialog/confirm-dialog';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { LoadingSpinner } from '../../../shared/components/loading-spinner/loading-spinner';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { EventStatusDirective } from '../../../shared/directives/event-status.directive';
import { EventStatusPipe } from '../../../shared/pipes/event-status.pipe';
import { EventCard } from '../event-card/event-card';

type Tab = 'registrations' | 'favorites';

/** Page "Mes événements" : inscriptions (avec annulation) et favoris. */
@Component({
  selector: 'app-my-events',
  imports: [
    RouterLink,
    DatePipe,
    LucideAngularModule,
    PageHeader,
    EmptyState,
    LoadingSpinner,
    ConfirmDialog,
    EventCard,
    EventStatusPipe,
    EventStatusDirective,
  ],
  templateUrl: './my-events.html',
})
export class MyEvents implements OnInit {
  readonly eventService = inject(EventService);
  readonly icons = { CalendarDays, CalendarX2, Heart, MapPin, Ticket };

  readonly tab = signal<Tab>('registrations');
  readonly registrations = signal<RegistrationWithEvent[]>([]);
  readonly favorites = signal<CampusEvent[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);

  /** Inscription sélectionnée pour l'annulation (ouvre la ConfirmDialog). */
  readonly toCancel = signal<RegistrationWithEvent | null>(null);

  readonly upcoming = computed(() =>
    this.registrations()
      .filter((r) => getEventStatus(r.event) !== 'past')
      .sort((a, b) => a.event.startDate.localeCompare(b.event.startDate)),
  );
  readonly past = computed(() =>
    this.registrations().filter((r) => getEventStatus(r.event) === 'past'),
  );

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(false);
    this.eventService.getMyRegistrations().subscribe({
      next: (list) => {
        this.registrations.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
    this.eventService.getEvents().subscribe({
      next: (events) => this.favorites.set(events.filter((e) => e.isFavorite)),
    });
  }

  confirmCancel(): void {
    const registration = this.toCancel();
    if (!registration) return;
    this.eventService.cancelRegistration(registration).subscribe(() => {
      this.registrations.update((list) => list.filter((r) => r.id !== registration.id));
      this.toCancel.set(null);
    });
  }

  removeFavorite(event: CampusEvent): void {
    this.eventService.toggleFavorite(event).subscribe(() => {
      this.favorites.update((list) => list.filter((e) => e.id !== event.id));
    });
  }
}
