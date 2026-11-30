import { Component, inject, input } from '@angular/core';
import { UpperCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { UniversityService } from '../../core/models/service.model';
import { FavoritesService } from '../../core/services/favorites.service';
import { IconComponent } from '../../shared/components/icon.component';
import { HighlightDirective } from '../../shared/directives/highlight.directive';
import { OpenStatusPipe } from '../../shared/pipes/open-status.pipe';

@Component({
  selector: 'app-service-card',
  imports: [RouterLink, UpperCasePipe, HighlightDirective, OpenStatusPipe, IconComponent],
  template: `
    @let status = service().openingHours | openStatus;
    <article
      class="flex h-full flex-col rounded-[14px] border border-border bg-surface p-5 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"
    >
      <div class="mb-4 flex items-start justify-between gap-3">
        <div class="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <app-icon [name]="service().icon" [size]="24" />
        </div>

        <div class="flex items-center gap-2">
          <span
            class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
            [class]="status === 'Open now' ? 'bg-success/10 text-success' : 'bg-border text-muted'"
          >
            <span class="size-1.5 rounded-full bg-current"></span>
            {{ status }}
          </span>
          <button
            type="button"
            class="rounded-lg p-1.5 text-secondary transition hover:bg-background hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            [attr.aria-pressed]="favorites.isFavorite(service().id)"
            [attr.aria-label]="
              favorites.isFavorite(service().id) ? 'Remove from favorites' : 'Add to favorites'
            "
            (click)="favorites.toggle(service().id)"
          >
            <app-icon name="Star" [size]="18" [filled]="favorites.isFavorite(service().id)" />
          </button>
        </div>
      </div>

      <p class="text-xs font-medium tracking-wide text-secondary">
        {{ service().category | uppercase }}
      </p>
      <h2
        class="mt-1 text-base font-semibold text-primary"
        [appHighlight]="service().name"
        [highlightTerm]="term()"
      ></h2>
      <p
        class="mt-2 text-sm text-muted"
        [appHighlight]="service().shortDescription"
        [highlightTerm]="term()"
      ></p>

      <ul class="mt-4 flex-1 space-y-1.5 text-xs text-muted">
        <li class="flex items-center gap-2">
          <app-icon name="MapPin" [size]="14" />
          {{ service().location }}
        </li>
        @if (service().openingHours[0]; as hours) {
          <li class="flex items-center gap-2">
            <app-icon name="Clock" [size]="14" />
            {{ hours.day }}, {{ hours.hours }}
          </li>
        }
      </ul>

      <div class="mt-4 border-t border-border pt-4">
        <a
          [routerLink]="['/services', service().id]"
          class="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition hover:gap-2.5 focus:outline-none focus-visible:underline"
        >
          View details
          <app-icon name="ArrowRight" [size]="16" />
        </a>
      </div>
    </article>
  `,
})
export class ServiceCardComponent {
  protected readonly favorites = inject(FavoritesService);

  readonly service = input.required<UniversityService>();
  readonly term = input('');
}
