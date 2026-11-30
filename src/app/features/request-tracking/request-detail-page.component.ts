import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { of } from 'rxjs';
import { catchError, map, startWith, switchMap, tap } from 'rxjs/operators';

import { AdministrativeRequest } from '../../core/models/request.model';
import { RequestTrackingApi } from '../../core/services/request-tracking-api';
import { buildAdvance, buildRejection, nextStatus } from '../../core/utils/request.utils';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { RequestCommentsComponent } from './request-comments.component';
import { RequestTimelineComponent } from './request-timeline.component';
import { ToastService } from '../../core/services/toast.service';

type LoadStatus = 'loading' | 'ready' | 'error';

@Component({
  selector: 'app-request-detail-page',
  imports: [
    DatePipe,
    RouterLink,
    StatusBadgeComponent,
    RequestTimelineComponent,
    RequestCommentsComponent,
    EmptyStateComponent,
    LoadingSpinnerComponent,
  ],
  template: `
    <a
      routerLink="/requests"
      class="mb-4 inline-block text-sm font-medium text-secondary hover:text-primary"
    >
      &larr; Back to my requests
    </a>

    @switch (status()) {
      @case ('loading') {
        <app-loading-spinner />
      }
      @case ('error') {
        <app-empty-state
          title="Request not found"
          message="This request does not exist or could not be loaded."
        >
          <a
            routerLink="/requests"
            class="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90"
          >
            Back to my requests
          </a>
        </app-empty-state>
      }
      @case ('ready') {
        @if (request(); as r) {
          @if (created()) {
            <p
              class="mb-4 rounded-lg bg-success/10 px-4 py-3 text-sm font-medium text-success"
              role="status"
            >
              Your request has been submitted. You will see its progress below.
            </p>
          }

          <section class="rounded-[14px] border border-border bg-surface p-6">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p class="text-xs font-medium tracking-wide text-secondary">{{ r.reference }}</p>
                <h1 class="mt-1 text-[28px] font-bold text-primary">{{ r.subject }}</h1>
              </div>
              <app-status-badge [status]="r.status" />
            </div>

            <p class="mt-4 text-sm leading-relaxed text-muted">{{ r.description }}</p>
            <p class="mt-3 rounded-lg bg-background px-4 py-3 text-sm font-medium text-primary">
              @switch (r.status) {
                @case ('Submitted') {
                  Your request was received and is waiting to be reviewed.
                }
                @case ('In review') {
                  An officer is currently reviewing your file.
                }
                @case ('Approved') {
                  Your file is validated. The document is being prepared.
                }
                @case ('Completed') {
                  Your request is complete. You can collect your document.
                }
                @default {
                  Your request was rejected. See the reason below.
                }
              }
            </p>
            <dl class="mt-6 grid gap-6 border-t border-border pt-6 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt class="text-[13px] font-medium text-secondary">Procedure</dt>
                <dd class="mt-1 text-sm">{{ r.procedureTitle }}</dd>
                <dd class="text-xs text-muted">{{ r.serviceName }}</dd>
              </div>
              <div>
                <dt class="text-[13px] font-medium text-secondary">Submitted</dt>
                <dd class="mt-1 text-sm">{{ r.createdAt | date: 'medium' }}</dd>
              </div>
              <div>
                <dt class="text-[13px] font-medium text-secondary">Last update</dt>
                <dd class="mt-1 text-sm">{{ r.updatedAt | date: 'medium' }}</dd>
              </div>
              <div>
                <dt class="text-[13px] font-medium text-secondary">Delivery</dt>
                <dd class="mt-1 text-sm">{{ r.deliveryMethod }}</dd>
                @if (r.deliveryAddress) {
                  <dd class="text-xs text-muted">{{ r.deliveryAddress }}</dd>
                }
              </div>
            </dl>
          </section>

          @if (r.status === 'Rejected' && r.rejectionReason) {
            <section
              class="mt-6 rounded-[14px] border border-error/30 bg-error/10 p-5"
              role="alert"
            >
              <h2 class="text-base font-semibold text-error">Reason for rejection</h2>
              <p class="mt-1 text-sm leading-relaxed">{{ r.rejectionReason }}</p>
              <a
                [routerLink]="['/requests/new']"
                [queryParams]="{ procedureId: r.procedureId }"
                class="mt-3 inline-block text-sm font-medium text-primary underline"
              >
                Submit a new request for this procedure
              </a>
            </section>
          }

          <div class="mt-6 grid gap-6 lg:grid-cols-2">
            <section class="rounded-[14px] border border-border bg-surface p-6">
              <h2 class="mb-5 text-xl font-semibold text-primary">History</h2>
              <app-request-timeline [history]="r.history" />
            </section>

            <section class="rounded-[14px] border border-border bg-surface p-6">
              <h2 class="mb-5 text-xl font-semibold text-primary">Comments</h2>
              <app-request-comments [comments]="r.comments" />
            </section>
          </div>

          @if (canAdvance() || canReject()) {
            <section class="mt-6 rounded-[14px] border border-dashed border-border bg-surface p-5">
              <h2 class="text-base font-semibold text-primary">Demo tools</h2>
              <p class="mt-1 text-sm text-muted">
                There is no real administration in this project. Use these buttons to simulate its
                response and watch the status, history and comments change.
              </p>
              <div class="mt-4 flex flex-wrap gap-3">
                @if (canAdvance()) {
                  <button
                    type="button"
                    [disabled]="updating()"
                    (click)="advance()"
                    class="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Simulate: move to "{{ nextLabel() }}"
                  </button>
                }
                @if (canReject()) {
                  <button
                    type="button"
                    [disabled]="updating()"
                    (click)="reject()"
                    class="rounded-lg border border-error bg-surface px-4 py-2 text-sm font-medium text-error transition hover:bg-error/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-error disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Simulate a rejection
                  </button>
                }
              </div>
            </section>
          }
        }
      }
    }
  `,
})
export class RequestDetailPageComponent {
  private readonly api = inject(RequestTrackingApi);
  private readonly notifications = inject(ToastService);
  /** Bound from the route parameter :id and the query parameter ?created. */
  readonly id = input.required<string>();
  readonly created = input<string>();

  protected readonly request = signal<AdministrativeRequest | null>(null);
  protected readonly updating = signal(false);

  protected readonly status = toSignal(
    toObservable(this.id).pipe(
      map(Number),
      switchMap((id) =>
        this.api.getRequest(id).pipe(
          tap((loaded) => this.request.set(loaded)),
          map((): LoadStatus => 'ready'),
          catchError(() => of<LoadStatus>('error')),
          startWith<LoadStatus>('loading'),
        ),
      ),
    ),
    { initialValue: 'loading' as LoadStatus },
  );

  protected readonly nextLabel = computed(() => {
    const r = this.request();
    return r ? nextStatus(r.status) : null;
  });
  protected readonly canAdvance = computed(() => this.nextLabel() !== null);
  protected readonly canReject = computed(() => {
    const r = this.request();
    return !!r && (r.status === 'Submitted' || r.status === 'In review');
  });

  protected advance(): void {
    const r = this.request();
    const patch = r ? buildAdvance(r) : null;
    if (r && patch) this.apply(r.id, patch);
  }

  protected reject(): void {
    const r = this.request();
    if (r) this.apply(r.id, buildRejection(r));
  }

  private apply(id: number, patch: Partial<AdministrativeRequest>): void {
    this.updating.set(true);
    this.api.updateRequest(id, patch).subscribe({
      next: (updated) => {
        this.request.set(updated);
        this.updating.set(false);
        this.notifications.success(`Status updated: ${updated.status}.`);
      },
      error: () => {
        this.updating.set(false);
        this.notifications.error('The update could not be saved.');
      },
    });
  }
}
