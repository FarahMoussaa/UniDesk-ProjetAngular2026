import { CardComponent } from '../../shared/components/card/card.component';
import { FeedbackMessageComponent } from '../../shared/components/feedback/feedback-message.component';
import { StatusTonePipe } from '../../shared/pipes/status-tone.pipe';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { FormLinkDirective } from '../../shared/directives/form-link.directive';
import { AppDatePipe } from '../../shared/pipes/app-date.pipe';
import { DestroyRef, Component, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { of } from 'rxjs';
import { catchError, map, startWith, switchMap, tap } from 'rxjs/operators';

import { AdministrativeRequest } from '../../core/models/request.model';
import { RequestTrackingApi } from '../../core/services/request-tracking-api';
import { buildAdvance, buildRejection, nextStatus } from '../../core/utils/request.utils';
import { EmptyStateComponent } from '../../shared/components/ui/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../shared/components/ui/loading-spinner/loading-spinner.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { RequestCommentsComponent } from './request-comments.component';
import { RequestTimelineComponent } from './request-timeline.component';
import { ToastService } from '../../core/services/toast.service';

type LoadStatus = 'loading' | 'ready' | 'error';

@Component({
  selector: 'app-request-detail-page',
  imports: [
    FormLinkDirective,
    AppDatePipe,
    RouterLink,
    StatusBadgeComponent,
    RequestTimelineComponent,
    RequestCommentsComponent,
    EmptyStateComponent,
    LoadingSpinnerComponent,
    ButtonComponent,
    StatusTonePipe,
    FeedbackMessageComponent,
    CardComponent,
  ],
  templateUrl: './request-detail-page.component.html',
})
export class RequestDetailPageComponent {
  private readonly destroyRef = inject(DestroyRef);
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
    this.api
      .updateRequest(id, patch)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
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
