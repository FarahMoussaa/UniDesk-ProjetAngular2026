import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CalendarHeart, Heart, LucideAngularModule } from 'lucide-angular';
import { CampusEvent, EVENT_CATEGORIES, getEventStatus } from '../../../core/models/event.model';
import { EventService } from '../../../core/services/event.service';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { LoadingSpinner } from '../../../shared/components/loading-spinner/loading-spinner';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { SearchBar } from '../../../shared/components/search-bar/search-bar';
import { EventCard } from '../event-card/event-card';

/**
 * Page "Événements" : composant PARENT.
 * Il contient (composants imbriqués) : PageHeader, SearchBar, EventCard (xN),
 * LoadingSpinner et EmptyState. C'est lui qui appelle le service, puis il
 * transmet les données aux enfants via @Input.
 */
@Component({
  selector: 'app-event-list',
  imports: [
    RouterLink,
    LucideAngularModule,
    PageHeader,
    SearchBar,
    EventCard,
    EmptyState,
    LoadingSpinner,
  ],
  templateUrl: './event-list.html',
})
export class EventList implements OnInit {
  // `readonly eventService` est public pour que le template lise isRegistered()
  readonly eventService = inject(EventService);

  readonly icons = { CalendarHeart, Heart };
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
  loadEvents(): void {
    this.loading.set(true);
    this.error.set(null);
    this.eventService.getEvents({ search: this.search(), category: this.category() }).subscribe({
      next: (events) => {
        this.events.set(events);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Unable to load events. Make sure JSON Server is running.');
        this.loading.set(false);
      },
    });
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
    this.eventService.toggleFavorite(event).subscribe((updated) => {
      // Mise à jour immuable : on crée un nouveau tableau pour que le signal se déclenche
      this.events.update((list) => list.map((e) => (e.id === updated.id ? updated : e)));
    });
  }

  resetFilters(): void {
    this.favoritesOnly.set(false);
    this.hidePast.set(false);
    this.category.set('');
    this.loadEvents();
  }
}
