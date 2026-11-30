import { DatePipe, NgClass, TitleCasePipe } from '@angular/common';
import { Component, Input, OnChanges, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ArrowLeft,
  Building,
  CalendarDays,
  CircleCheck,
  Clock,
  Heart,
  LucideAngularModule,
  MapPin,
  Tag,
  Users,
} from 'lucide-angular';
import { CampusEvent, getEventStatus, remainingSeats } from '../../../core/models/event.model';
import { EventService } from '../../../core/services/event.service';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { LoadingSpinner } from '../../../shared/components/loading-spinner/loading-spinner';
import { EventStatusDirective } from '../../../shared/directives/event-status.directive';
import { EventStatusPipe } from '../../../shared/pipes/event-status.pipe';
import { CATEGORY_STYLES } from '../category-style';

/** Page de détail d'un événement : /campus-life/events/:id */
@Component({
  selector: 'app-event-details',
  imports: [
    RouterLink,
    DatePipe,
    TitleCasePipe,
    NgClass,
    LucideAngularModule,
    EventStatusPipe,
    EventStatusDirective,
    LoadingSpinner,
    EmptyState,
  ],
  templateUrl: './event-details.html',
})
export class EventDetails implements OnChanges {
  /** Rempli automatiquement depuis le paramètre :id de l'URL (withComponentInputBinding). */
  @Input() id!: string;

  private readonly eventService = inject(EventService);

  readonly icons = {
    ArrowLeft,
    Building,
    CalendarDays,
    CircleCheck,
    Clock,
    Heart,
    MapPin,
    Tag,
    Users,
  };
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

  /** ngOnChanges (et non ngOnInit) : si on passe de /events/1 à /events/2, l'id change. */
  ngOnChanges(): void {
    this.loading.set(true);
    this.error.set(false);
    this.eventService.getEventById(Number(this.id)).subscribe({
      next: (event) => {
        this.event.set(event);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }

  /** Vrai si l'événement commence et finit le même jour. */
  sameDay(e: CampusEvent): boolean {
    return e.startDate.slice(0, 10) === e.endDate.slice(0, 10);
  }

  toggleFavorite(): void {
    const e = this.event();
    if (!e) return;
    this.eventService.toggleFavorite(e).subscribe((updated) => this.event.set(updated));
  }
}
