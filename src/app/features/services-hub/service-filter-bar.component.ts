import { SearchBarComponent } from '../../shared/components/search-bar/search-bar';
import { FilterChipComponent } from '../../shared/components/filter-chip/filter-chip.component';

import { Component, model } from '@angular/core';

import { SERVICE_CATEGORIES } from '../../core/models/service.model';

@Component({
  selector: 'app-service-filter-bar',
  imports: [FilterChipComponent, SearchBarComponent],
  template: `
    <div class="mb-6 space-y-4">
      <app-search-bar
        inputId="service-search"
        placeholder="Search services..."
        [value]="search()"
        [debounce]="0"
        (searchChange)="search.set($event)"
      />

      <div class="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        <button
          appFilterChip
          type="button"
          [selected]="category() === ''"
          [attr.aria-pressed]="category() === ''"
          (click)="category.set('')"
        >
          All
        </button>
        @for (c of categories; track c) {
          <button
            appFilterChip
            type="button"
            [selected]="category() === c"
            [attr.aria-pressed]="category() === c"
            (click)="category.set(c)"
          >
            {{ c }}
          </button>
        }
      </div>
    </div>
  `,
})
export class ServiceFilterBarComponent {
  readonly search = model('');
  readonly category = model('');
  protected readonly categories = SERVICE_CATEGORIES;
}
