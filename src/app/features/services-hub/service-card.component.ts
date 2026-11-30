import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { UniversityService } from '../../core/models/service.model';
import { FavoritesService } from '../../core/services/favorites.service';
import { IconComponent } from '../../shared/components/icon.component';
import { HighlightDirective } from '../../shared/directives/highlight.directive';
import { OpenStatusPipe } from '../../shared/pipes/open-status.pipe';

@Component({
  selector: 'app-service-card',
  imports: [RouterLink, HighlightDirective, OpenStatusPipe, IconComponent],
  template: `
    @let status = service().openingHours | openStatus;
    <article class="card card-interactive group flex h-full flex-col overflow-hidden">
      <div class="relative h-24 bg-gradient-to-br from-navy to-slate-blue p-4">
        <span class="rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-semibold text-navy">
          {{ service().category }}
        </span>
        <button
          type="button"
          class="absolute right-3 top-3 rounded-full bg-white/90 p-1.5 text-slate-blue transition hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          [attr.aria-pressed]="favorites.isFavorite(service().id)"
          [attr.aria-label]="
            favorites.isFavorite(service().id) ? 'Remove from favorites' : 'Add to favorites'
          "
          (click)="favorites.toggle(service().id)"
        >
          <app-icon name="Star" [size]="18" [filled]="favorites.isFavorite(service().id)" />
        </button>
        <div class="absolute bottom-3 left-4 text-white">
          <app-icon [name]="service().icon" [size]="32" />
        </div>
      </div>

      <div class="flex flex-1 flex-col p-4">
        <div class="mb-2">
          <span
            class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
            [class]="status === 'Open now' ? 'bg-success/10 text-success' : 'bg-border text-muted'"
          >
            <span class="size-1.5 rounded-full bg-current"></span>
            {{ status }}
          </span>
        </div>

        <h2 class="text-base font-semibold text-ink group-hover:text-navy">
          <a
            [routerLink]="['/services', service().id]"
            [appHighlight]="service().name"
            [highlightTerm]="term()"
          ></a>
        </h2>
        <p
          class="mt-2 text-sm text-slate-blue"
          [appHighlight]="service().shortDescription"
          [highlightTerm]="term()"
        ></p>

        <ul class="mt-3 flex-1 space-y-1.5 text-sm text-slate-blue">
          <li class="flex items-center gap-2">
            <app-icon name="MapPin" [size]="15" />
            {{ service().location }}
          </li>
          @if (service().openingHours[0]; as hours) {
            <li class="flex items-center gap-2">
              <app-icon name="Clock" [size]="15" />
              {{ hours.day }}, {{ hours.hours }}
            </li>
          }
        </ul>

        <a [routerLink]="['/services', service().id]" class="btn-secondary mt-4 w-full">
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
