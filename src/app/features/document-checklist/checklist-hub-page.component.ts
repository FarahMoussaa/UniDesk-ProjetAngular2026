import { CardComponent } from '../../shared/components/card/card.component';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { Component, computed, inject } from '@angular/core';

import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError, map, startWith } from 'rxjs/operators';

import { ProcedureWithService } from '../../core/models/checklist.model';
import { DocumentChecklistApi } from '../../core/services/document-checklist-api';
import { ChecklistSummary, computeProgress } from '../../core/utils/checklist.utils';
import { EmptyStateComponent } from '../../shared/components/ui/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../shared/components/ui/loading-spinner/loading-spinner.component';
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
    ButtonComponent,
    CardComponent,
  ],
  templateUrl: './checklist-hub-page.component.html',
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
