import { CardComponent } from '../../shared/components/card/card.component';
import { FeedbackMessageComponent } from '../../shared/components/feedback/feedback-message.component';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { DestroyRef, Component, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map, startWith, switchMap, tap } from 'rxjs/operators';
import { IconComponent } from '../../shared/components/icon.component';
import { ProcedureWithService, RequiredDocument } from '../../core/models/checklist.model';
import { DocumentChecklistApi } from '../../core/services/document-checklist-api';
import { computeProgress } from '../../core/utils/checklist.utils';
import { EmptyStateComponent } from '../../shared/components/ui/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../shared/components/ui/loading-spinner/loading-spinner.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { ProgressBarComponent } from '../../shared/components/progress-bar.component';
import { ProgressStatusPipe } from '../../shared/pipes/progress-status.pipe';
import { DocumentItemComponent } from './document-item.component';

type PageState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; procedure: ProcedureWithService; documents: RequiredDocument[] };

@Component({
  selector: 'app-checklist-page',
  imports: [
    RouterLink,
    PageHeaderComponent,
    ProgressBarComponent,
    DocumentItemComponent,
    EmptyStateComponent,
    LoadingSpinnerComponent,
    ProgressStatusPipe,
    IconComponent,
    ButtonComponent,
    FeedbackMessageComponent,
    CardComponent,
  ],
  templateUrl: './checklist-page.component.html',
})
export class ChecklistPageComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly api = inject(DocumentChecklistApi);

  /** Bound from the route parameter :procedureId (withComponentInputBinding). */
  readonly procedureId = input.required<string>();

  protected readonly checkedIds = signal<number[]>([]);
  protected readonly saveError = signal(false);

  private readonly state = toSignal(
    toObservable(this.procedureId).pipe(
      map(Number),
      switchMap((id): Observable<PageState> =>
        forkJoin({
          procedure: this.api.getProcedure(id),
          documents: this.api.getDocuments(id),
          progress: this.api.getProgress(id),
        }).pipe(
          tap((result) => this.checkedIds.set(result.progress.checkedDocumentIds)),
          map((result): PageState => ({
            status: 'ready',
            procedure: result.procedure,
            documents: result.documents,
          })),
          catchError(() => of<PageState>({ status: 'error' })),
          startWith<PageState>({ status: 'loading' }),
        ),
      ),
    ),
    { initialValue: { status: 'loading' } as PageState },
  );

  protected readonly status = computed(() => this.state().status);

  protected readonly procedure = computed(() => {
    const s = this.state();
    return s.status === 'ready' ? s.procedure : null;
  });

  protected readonly documents = computed(() => {
    const s = this.state();
    return s.status === 'ready' ? s.documents : [];
  });

  protected readonly summary = computed(() => computeProgress(this.documents(), this.checkedIds()));

  protected toggle(documentId: number): void {
    const previous = this.checkedIds();
    const next = previous.includes(documentId)
      ? previous.filter((id) => id !== documentId)
      : [...previous, documentId];

    // Optimistic update: the UI reacts immediately, the server is updated in the background.
    this.checkedIds.set(next);
    this.saveError.set(false);

    this.api
      .saveProgress(Number(this.procedureId()), next)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: () => {
          this.checkedIds.set(previous); // roll back if the server refused
          this.saveError.set(true);
        },
      });
  }
}
