import { Subject, catchError, of, switchMap } from 'rxjs';
import { ToastService } from '../../../core/services/toast.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FilterChipComponent } from '../../../shared/components/filter-chip/filter-chip.component';
import { CardComponent } from '../../../shared/components/card/card.component';
import { InputDirective } from '../../../shared/directives/input.directive';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { IconComponent } from '../../../shared/components/icon.component';
import { DestroyRef, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CampusEvent, EVENT_CATEGORIES, getEventStatus } from '../../../core/models/event.model';
import { EventService } from '../../../core/services/event.service';
import { EmptyStateComponent } from '../../../shared/components/ui/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../shared/components/ui/loading-spinner/loading-spinner.component';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { SearchBarComponent } from '../../../shared/components/search-bar/search-bar';
import { EventCard } from '../event-card/event-card';

/**
 * Page "Événements" : composant PARENT.
 * Il contient (composants imbriqués) : PageHeaderComponent, SearchBarComponent, EventCard (xN),
 * LoadingSpinnerComponent et EmptyStateComponent. C'est lui qui appelle le service, puis il
 * transmet les données aux enfants via @Input.
 */
@Component({
  selector: 'app-event-list',
  imports: [
    RouterLink,
    PageHeaderComponent,
    SearchBarComponent,
    EventCard,
    EmptyStateComponent,
    LoadingSpinnerComponent,
    IconComponent,
    ButtonComponent,
    InputDirective,
    CardComponent,
    FilterChipComponent,
  ],
  templateUrl: './event-list.html',
})
export class EventList implements OnInit {
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  // `readonly eventService` est public pour que le template lise isRegistered()
  readonly eventService = inject(EventService);
  readonly categories = EVENT_CATEGORIES;

  // État de la page (signals)
  readonly events = signal<CampusEvent[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  // Filtres
  readonly search = signal('');
  readonly category = signal('');
  readonly favoritesOnly = signal(false);
  readonly hidePast = signal(true);

  /** Liste finale affichée : filtres côté client appliqués sur la réponse du serveur. */
  readonly visibleEvents = computed(() =>
    this.events().filter(
      (e) =>
        (!this.favoritesOnly() || e.isFavorite) &&
        (!this.hidePast() || getEventStatus(e) !== 'past'),
    ),
  );

  ngOnInit(): void {
    this.loadEvents();
  }

  /** Recherche et catégorie sont envoyées au serveur (JSON Server filtre pour nous). */
  private readonly reloadRequests = new Subject<void>();

  constructor() {
    this.reloadRequests
      .pipe(
        switchMap(() => {
          this.loading.set(true);
          this.error.set(null);
          return this.eventService
            .getEvents({ search: this.search(), category: this.category() })
            .pipe(
              catchError(() => {
                this.error.set('Unable to load events. Make sure JSON Server is running.');
                return of([] as CampusEvent[]);
              }),
            );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((events) => {
        this.events.set(events);
        this.loading.set(false);
      });
  }

  loadEvents(): void {
    this.reloadRequests.next();
  }

  onSearch(text: string): void {
    this.search.set(text);
    this.loadEvents();
  }

  selectCategory(category: string): void {
    this.category.set(this.category() === category ? '' : category);
    this.loadEvents();
  }

  /** Réagit à l'@Output de EventCard. */
  onFavoriteToggle(event: CampusEvent): void {
    this.eventService
      .toggleFavorite(event)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updated) => {
          // Mise à jour immuable : on crée un nouveau tableau pour que le signal se déclenche
          this.events.update((list) => list.map((e) => (e.id === updated.id ? updated : e)));
        },
        error: () => this.toast.error(),
      });
  }

  resetFilters(): void {
    this.search.set('');
    this.favoritesOnly.set(false);
    this.hidePast.set(false);
    this.category.set('');
    this.loadEvents();
  }
}
