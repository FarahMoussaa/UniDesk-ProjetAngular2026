import { Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map, startWith, switchMap, tap } from 'rxjs/operators';
import { IconComponent } from '../../shared/components/icon.component';
import { ProcedureWithService, RequiredDocument } from '../../core/models/checklist.model';
import { DocumentChecklistApi } from '../../core/services/document-checklist-api';
import { computeProgress } from '../../core/utils/checklist.utils';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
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
    IconComponent, // <-- à ajouter
  ],
  template: `
    <a
      routerLink="/checklist"
      class="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-secondary hover:text-primary"
    >
      <app-icon name="ArrowLeft" [size]="16" />
      Back to checklists
    </a>

    @switch (status()) {
      @case ('loading') {
        <app-loading-spinner />
      }
      @case ('error') {
        <app-empty-state
          title="Checklist not found"
          message="This procedure does not exist or could not be loaded."
        >
          <a
            routerLink="/checklist"
            class="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90"
          >
            Back to checklists
          </a>
        </app-empty-state>
      }
      @case ('ready') {
        @if (procedure(); as p) {
          <app-page-header [title]="p.title" [description]="p.service?.name ?? ''" />

          <section class="mb-6 rounded-[14px] border border-border bg-surface p-5">
            <app-progress-bar label="Required documents prepared" [value]="summary().percent" />
            <p class="mt-3 text-sm text-muted">
              {{ summary().done }} of {{ summary().total }} required documents ready &middot;
              <span class="font-medium text-primary">{{ summary().percent | progressStatus }}</span>
            </p>
          </section>

          @if (summary().percent === 100) {
            <p
              class="mb-4 rounded-lg bg-success/10 px-4 py-3 text-sm font-medium text-success"
              role="status"
            >
              All required documents are ready. You can now submit your request.
            </p>
          }

          @if (saveError()) {
            <p
              class="mb-4 rounded-lg bg-error/10 px-4 py-3 text-sm font-medium text-error"
              role="alert"
            >
              Your change could not be saved. Please try again.
            </p>
          }

          <div class="flex flex-col gap-3">
            @for (doc of documents(); track doc.id) {
              <app-document-item
                [document]="doc"
                [checked]="checkedIds().includes(doc.id)"
                (toggled)="toggle($event)"
              />
            } @empty {
              <app-empty-state
                title="No documents required"
                message="This procedure does not require any document."
              />
            }
          </div>
        }
      }
    }
  `,
})
export class ChecklistPageComponent {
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

    this.api.saveProgress(Number(this.procedureId()), next).subscribe({
      error: () => {
        this.checkedIds.set(previous); // roll back if the server refused
        this.saveError.set(true);
      },
    });
  }
}
