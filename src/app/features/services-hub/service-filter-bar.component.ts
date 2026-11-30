import { Component, model } from '@angular/core';

import { SERVICE_CATEGORIES } from '../../core/models/service.model';
import { IconComponent } from '../../shared/components/icon.component';

@Component({
  selector: 'app-service-filter-bar',
  imports: [IconComponent],
  template: `
    <div class="mb-6 space-y-4">
      <div class="relative">
        <label for="service-search" class="sr-only">Search services</label>
        <app-icon
          name="Search"
          [size]="18"
          class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          id="service-search"
          type="search"
          placeholder="Search services..."
          class="h-11 w-full rounded-lg border border-border bg-surface pl-10 pr-3 text-sm focus:border-primary focus:outline-none"
          [value]="search()"
          (input)="onSearch($event)"
        />
      </div>

      <div class="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        <button
          type="button"
          [class]="chipClass('')"
          [attr.aria-pressed]="category() === ''"
          (click)="category.set('')"
        >
          All
        </button>
        @for (c of categories; track c) {
          <button
            type="button"
            [class]="chipClass(c)"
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

  protected onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  protected chipClass(value: string): string {
    const base =
      'rounded-full border px-4 py-1.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary';
    return this.category() === value
      ? `${base} border-primary bg-primary text-white`
      : `${base} border-border bg-surface text-secondary hover:border-primary/40 hover:text-primary`;
  }
}
