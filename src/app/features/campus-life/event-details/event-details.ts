import { Subject, catchError, of, switchMap } from 'rxjs';
import { ToastService } from '../../../core/services/toast.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { StatusBadgeComponent } from '../../../shared/components/status-badge.component';
import { StatusTonePipe } from '../../../shared/pipes/status-tone.pipe';
import { CardComponent } from '../../../shared/components/card/card.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { IconComponent } from '../../../shared/components/icon.component';
import { FormLinkDirective } from '../../../shared/directives/form-link.directive';
import { AppDatePipe } from '../../../shared/pipes/app-date.pipe';
import { DatePipe, NgClass, TitleCasePipe } from '@angular/common';
import { DestroyRef, Component, Input, OnChanges, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CampusEvent, getEventStatus, remainingSeats } from '../../../core/models/event.model';
import { EventService } from '../../../core/services/event.service';
import { EmptyStateComponent } from '../../../shared/components/ui/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../shared/components/ui/loading-spinner/loading-spinner.component';
import { EventStatusPipe } from '../../../shared/pipes/event-status.pipe';
import { CATEGORY_STYLES } from '../category-style';

/** Page de détail d'un événement : /campus-life/events/:id */
@Component({
  selector: 'app-event-details',
  imports: [
    FormLinkDirective,
    AppDatePipe,
    RouterLink,
    DatePipe,
    TitleCasePipe,
    NgClass,
    EventStatusPipe,
    LoadingSpinnerComponent,
    EmptyStateComponent,
    IconComponent,
    ButtonComponent,
    CardComponent,
    StatusTonePipe,
    StatusBadgeComponent,
  ],
  templateUrl: './event-details.html',
})
export class EventDetails implements OnChanges {
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  /** Rempli automatiquement depuis le paramètre :id de l'URL (withComponentInputBinding). */
  @Input() id!: string;

  private readonly eventService = inject(EventService);
  readonly categoryStyles = CATEGORY_STYLES;

  readonly event = signal<CampusEvent | null>(null);
  readonly loading = signal(true);
  readonly error = signal(false);

  readonly status = computed(() => {
    const e = this.event();
    return e ? getEventStatus(e) : null;
  });
  readonly seatsLeft = computed(() => {
    const e = this.event();
    return e ? remainingSeats(e) : 0;
  });
  readonly isRegistered = computed(() => {
    const e = this.event();
    return !!e && this.eventService.myEventIds().includes(e.id);
  });
  /** On ne peut s'inscrire que si l'événement est à venir et qu'on n'est pas déjà inscrit. */
  readonly canRegister = computed(() => this.status() === 'upcoming' && !this.isRegistered());

  private readonly eventRequests = new Subject<number>();

  constructor() {
    this.eventRequests
      .pipe(
        switchMap((id) => {
          this.loading.set(true);
          this.error.set(false);
          return this.eventService.getEventById(id).pipe(
            catchError(() => {
              this.error.set(true);
              return of(null);
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((event) => {
        this.event.set(event);
        this.loading.set(false);
      });
  }

  ngOnChanges(): void {
    this.eventRequests.next(Number(this.id));
  }

  /** Vrai si l'événement commence et finit le même jour. */
  sameDay(e: CampusEvent): boolean {
    return e.startDate.slice(0, 10) === e.endDate.slice(0, 10);
  }

  toggleFavorite(): void {
    const e = this.event();
    if (!e) return;
    this.eventService
      .toggleFavorite(e)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ next: (updated) => this.event.set(updated), error: () => this.toast.error() });
  }
}
