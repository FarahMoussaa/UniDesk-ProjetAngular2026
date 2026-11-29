import { Component, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { LostFoundService } from '../../services/lost-found.service';
import { LostFoundItem, LostFoundFilters } from '../../models/lost-found-item.model';
import { LostFoundCardComponent } from '../../components/lost-found-card/lost-found-card.component';
import { ItemFiltersComponent } from '../../components/item-filters/item-filters.component';
import { EmptyStateComponent } from '../../../../shared/components/ui/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../../shared/components/ui/loading-spinner/loading-spinner.component';
import { PageHeaderComponent } from '../../../../shared/components/ui/page-header/page-header.component';

@Component({
  selector: 'app-lost-found-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    LostFoundCardComponent,
    ItemFiltersComponent,
    EmptyStateComponent,
    LoadingSpinnerComponent,
    PageHeaderComponent,
  ],
  styleUrl: './lost-found-list.page.css',
  templateUrl: './lost-found-list.page.html',
})
export class LostFoundListPage {
  private readonly service = inject(LostFoundService);
  private readonly router = inject(Router);

  filters = signal<LostFoundFilters>({});
  items = signal<LostFoundItem[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  private request?: Subscription;

  ngOnDestroy(): void {
    this.request?.unsubscribe();
  }

  load(): void {
    this.request?.unsubscribe();
    this.loading.set(true);
    this.error.set(null);
    this.request = this.service.getItems({ ...this.filters() }).subscribe({
      next: (items) => {
        this.items.set(items);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Unable to load publications. Please try again later.');
        this.loading.set(false);
      },
    });
  }

  onFiltersChange(filters: LostFoundFilters): void {
    this.filters.set(filters);
    this.load();
  }

  onSearch(query: string): void {
    this.filters.set({ ...this.filters(), search: query });
    this.load();
  }

  onView(id: string): void {
    this.router.navigate(['/lost-found', id]);
  }

  ngOnInit(): void {
    this.load();
  }
}
