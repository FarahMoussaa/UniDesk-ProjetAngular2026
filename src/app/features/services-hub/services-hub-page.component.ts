import { LoadingSpinnerComponent } from '../../shared/components/ui/loading-spinner/loading-spinner.component';
import { FilterChipComponent } from '../../shared/components/filter-chip/filter-chip.component';

import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { combineLatest, of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';

import { UniversityService } from '../../core/models/service.model';
import { FavoritesService } from '../../core/services/favorites.service';
import { UniversityServiceApi } from '../../core/services/university-service-api';
import { EmptyStateComponent } from '../../shared/components/ui/empty-state/empty-state.component';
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
    FilterChipComponent,
    LoadingSpinnerComponent,
  ],
  templateUrl: './services-hub-page.component.html',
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
}
