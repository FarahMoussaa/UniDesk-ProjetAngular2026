import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { combineLatest, of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';

import { UniversityService } from '../../core/models/service.model';
import { FavoritesService } from '../../core/services/favorites.service';
import { UniversityServiceApi } from '../../core/services/university-service-api';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { IconComponent } from '../../shared/components/icon.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { ServiceCardComponent } from './service-card.component';
import { ServiceFilterBarComponent } from './service-filter-bar.component';

@Component({
  selector: 'app-services-hub-page',
  imports: [
    PageHeaderComponent,
    ServiceFilterBarComponent,
    ServiceCardComponent,
    EmptyStateComponent,
    IconComponent,
  ],
  template: `
    <app-page-header
      title="University Services"
      description="Browse services, opening hours and the procedures available to you."
    />

    <app-service-filter-bar [(search)]="search" [(category)]="category" />

    <div class="-mt-2 mb-6">
      <button
        type="button"
        [class]="favoritesChipClass()"
        [attr.aria-pressed]="favoritesOnly()"
        (click)="favoritesOnly.set(!favoritesOnly())"
      >
        <app-icon name="Star" [size]="16" [filled]="favoritesOnly()" />
        Favorites only
      </button>
    </div>

    @if (loading() && services().length === 0) {
      <div
        class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
        aria-busy="true"
        aria-label="Loading services"
      >
        @for (n of skeletons; track n) {
          <div class="h-60 animate-pulse rounded-[14px] border border-border bg-surface"></div>
        }
      </div>
    } @else if (error()) {
      <app-empty-state
        title="Something went wrong"
        message="We could not load the services. Make sure the API is running (npm run api)."
      />
    } @else if (visibleServices().length === 0) {
      <app-empty-state
        [title]="favoritesOnly() ? 'No favorite yet' : 'No services found'"
        [message]="
          favoritesOnly()
            ? 'Click the star on a service card to add it to your favorites.'
            : 'Try a different keyword or select another category.'
        "
      />
    } @else {
      <p class="mb-3 text-sm text-muted">{{ visibleServices().length }} service(s) found</p>
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        @for (service of visibleServices(); track service.id) {
          <app-service-card [service]="service" [term]="search()" />
        }
      </div>
    }
  `,
})
export class ServicesHubPageComponent {
  private readonly api = inject(UniversityServiceApi);
  private readonly favoritesService = inject(FavoritesService);

  /** ?favorites=1 in the URL (topbar link) opens the page with the favorites filter on. */
  readonly favorites = input<string>();

  protected readonly search = signal('');
  protected readonly category = signal('');
  protected readonly favoritesOnly = linkedSignal(() => this.favorites() === '1');
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly skeletons = [1, 2, 3, 4, 5, 6];

  protected readonly services = toSignal(
    combineLatest([
      toObservable(this.search).pipe(debounceTime(300), distinctUntilChanged()),
      toObservable(this.category),
    ]).pipe(
      tap(() => {
        this.loading.set(true);
        this.error.set(false);
      }),
      switchMap(([search, category]) =>
        this.api.getServices(search, category).pipe(
          catchError(() => {
            this.error.set(true);
            return of([] as UniversityService[]);
          }),
        ),
      ),
      tap(() => this.loading.set(false)),
    ),
    { initialValue: [] as UniversityService[] },
  );

  protected readonly visibleServices = computed(() =>
    this.favoritesOnly()
      ? this.services().filter((s) => this.favoritesService.isFavorite(s.id))
      : this.services(),
  );

  protected readonly favoritesChipClass = computed(() => {
    const base =
      'inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary';
    return this.favoritesOnly()
      ? `${base} border-primary bg-primary text-white`
      : `${base} border-border bg-surface text-secondary hover:border-primary/40 hover:text-primary`;
  });
}
