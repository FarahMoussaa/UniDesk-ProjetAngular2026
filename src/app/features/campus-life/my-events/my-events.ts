import { forkJoin, finalize } from 'rxjs';
import { ToastService } from '../../../core/services/toast.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FilterChipComponent } from '../../../shared/components/filter-chip/filter-chip.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge.component';
import { StatusTonePipe } from '../../../shared/pipes/status-tone.pipe';
import { CardComponent } from '../../../shared/components/card/card.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { IconComponent } from '../../../shared/components/icon.component';
import { AppDatePipe } from '../../../shared/pipes/app-date.pipe';
import { DestroyRef, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CampusEvent, getEventStatus } from '../../../core/models/event.model';
import { EventService, RegistrationWithEvent } from '../../../core/services/event.service';
import { ConfirmDialogComponent } from '../../../shared/components/ui/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../shared/components/ui/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../shared/components/ui/loading-spinner/loading-spinner.component';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { EventStatusPipe } from '../../../shared/pipes/event-status.pipe';
import { EventCard } from '../event-card/event-card';

type Tab = 'registrations' | 'favorites';

/** Page "Mes événements" : inscriptions (avec annulation) et favoris. */
@Component({
  selector: 'app-my-events',
  imports: [
    AppDatePipe,
    RouterLink,
    PageHeaderComponent,
    EmptyStateComponent,
    LoadingSpinnerComponent,
    ConfirmDialogComponent,
    EventCard,
    EventStatusPipe,
    IconComponent,
    ButtonComponent,
    CardComponent,
    StatusTonePipe,
    StatusBadgeComponent,
    FilterChipComponent,
  ],
  templateUrl: './my-events.html',
})
export class MyEvents implements OnInit {
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  readonly eventService = inject(EventService);

  readonly tab = signal<Tab>('registrations');
  readonly registrations = signal<RegistrationWithEvent[]>([]);
  readonly favorites = signal<CampusEvent[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);

  /** Inscription sélectionnée pour l'annulation (ouvre la ConfirmDialogComponent). */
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
    forkJoin({
      registrations: this.eventService.getMyRegistrations(),
      events: this.eventService.getEvents(),
    })
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: ({ registrations, events }) => {
          this.registrations.set(registrations);
          this.favorites.set(events.filter((event) => event.isFavorite));
        },
        error: () => this.error.set(true),
      });
  }

  confirmCancel(): void {
    const registration = this.toCancel();
    if (!registration) return;
    this.eventService
      .cancelRegistration(registration)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.registrations.update((list) => list.filter((r) => r.id !== registration.id));
          this.toCancel.set(null);
        },
        error: () => this.toast.error(),
      });
  }

  removeFavorite(event: CampusEvent): void {
    this.eventService
      .toggleFavorite(event)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.favorites.update((list) => list.filter((e) => e.id !== event.id));
        },
        error: () => this.toast.error(),
      });
  }
}
