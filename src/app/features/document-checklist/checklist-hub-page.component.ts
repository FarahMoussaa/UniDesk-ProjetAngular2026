import { Component, computed } from '@angular/core';
import { inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError, map, startWith } from 'rxjs/operators';

import { ProcedureWithService } from '../../core/models/checklist.model';
import { DocumentChecklistApi } from '../../core/services/document-checklist-api';
import { ChecklistSummary, computeProgress } from '../../core/utils/checklist.utils';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { ProgressBarComponent } from '../../shared/components/progress-bar.component';
import { ProgressStatusPipe } from '../../shared/pipes/progress-status.pipe';

interface ChecklistRow {
  procedure: ProcedureWithService;
  summary: ChecklistSummary;
}

type HubState =
  { status: 'loading' } | { status: 'error' } | { status: 'ready'; rows: ChecklistRow[] };

@Component({
  selector: 'app-checklist-hub-page',
  imports: [
    RouterLink,
    PageHeaderComponent,
    ProgressBarComponent,
    EmptyStateComponent,
    LoadingSpinnerComponent,
    ProgressStatusPipe,
  ],
  template: `
    <app-page-header
      title="Document Checklist"
      description="Check which documents you need for each procedure and track your preparation."
    />

    @switch (status()) {
      @case ('loading') {
        <app-loading-spinner />
      }
      @case ('error') {
        <app-empty-state
          title="Something went wrong"
          message="We could not load the checklists. Make sure the API is running (npm run api)."
        />
      }
      @case ('ready') {
        @if (rows().length === 0) {
          <app-empty-state
            title="No procedures available"
            message="There is no procedure to prepare for the moment."
          />
        } @else {
          <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            @for (row of rows(); track row.procedure.id) {
              <article
                class="flex h-full flex-col rounded-[14px] border border-border bg-surface p-5"
              >
                <p class="text-xs font-medium tracking-wide text-secondary">
                  {{ row.procedure.service?.name }}
                </p>
                <h2 class="mt-1 text-base font-semibold text-primary">{{ row.procedure.title }}</h2>
                <p class="mt-2 flex-1 text-sm text-muted">{{ row.procedure.description }}</p>

                <div class="mt-4">
                  <app-progress-bar label="Preparation" [value]="row.summary.percent" />
                  <p class="mt-2 text-xs text-muted">
                    {{ row.summary.done }}/{{ row.summary.total }} required documents &middot;
                    {{ row.summary.percent | progressStatus }}
                  </p>
                </div>

                <a
                  [routerLink]="['/checklist', row.procedure.id]"
                  class="mt-4 rounded-lg bg-primary px-3 py-2 text-center text-sm font-medium text-white transition hover:bg-primary/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  Open checklist
                </a>
              </article>
            }
          </div>
        }
      }
    }
  `,
})
export class ChecklistHubPageComponent {
  private readonly api = inject(DocumentChecklistApi);

  private readonly state = toSignal(
    forkJoin({
      procedures: this.api.getProcedures(),
      documents: this.api.getDocuments(),
      progress: this.api.getAllProgress(),
    }).pipe(
      map(({ procedures, documents, progress }): HubState => ({
        status: 'ready',
        rows: procedures.map((procedure) => ({
          procedure,
          summary: computeProgress(
            documents.filter((d) => d.procedureId === procedure.id),
            progress.find((p) => p.procedureId === procedure.id)?.checkedDocumentIds ?? [],
          ),
        })),
      })),
      catchError(() => of<HubState>({ status: 'error' })),
      startWith<HubState>({ status: 'loading' }),
    ),
    { initialValue: { status: 'loading' } as HubState },
  );

  protected readonly status = computed(() => this.state().status);

  protected readonly rows = computed(() => {
    const s = this.state();
    return s.status === 'ready' ? s.rows : [];
  });
}
