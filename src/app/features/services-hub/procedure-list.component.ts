import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Procedure } from '../../core/models/service.model';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';

@Component({
  selector: 'app-procedure-list',
  imports: [RouterLink, EmptyStateComponent],
  template: `
    @if (procedures().length === 0) {
      <app-empty-state
        title="No procedures available"
        message="This service has no online procedures yet."
      />
    } @else {
      <ul class="flex flex-col gap-3">
        @for (p of procedures(); track p.id) {
          <li
            class="flex flex-col gap-3 rounded-[14px] border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <h3 class="text-base font-semibold text-primary">{{ p.title }}</h3>
              <p class="mt-1 text-sm text-muted">{{ p.description }}</p>
              <p class="mt-2 text-xs text-secondary">
                Estimated time: {{ p.estimatedDays }} {{ p.estimatedDays === 1 ? 'day' : 'days' }}
              </p>
            </div>

            <div class="flex flex-wrap gap-2">
              <a
                [routerLink]="['/checklist', p.id]"
                class="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-primary transition hover:bg-background focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Document checklist
              </a>
              <a
                [routerLink]="['/requests/new']"
                [queryParams]="{ procedureId: p.id }"
                class="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-primary transition hover:bg-accent/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Start request
              </a>
            </div>
          </li>
        }
      </ul>
    }
  `,
})
export class ProcedureListComponent {
  readonly procedures = input.required<Procedure[]>();
}
