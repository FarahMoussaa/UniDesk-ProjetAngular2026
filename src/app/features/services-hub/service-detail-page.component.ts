import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { StatusTonePipe } from '../../shared/pipes/status-tone.pipe';
import { CardComponent } from '../../shared/components/card/card.component';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import { IconComponent } from '../../shared/components/icon.component';
import { Procedure, UniversityService } from '../../core/models/service.model';
import { UniversityServiceApi } from '../../core/services/university-service-api';
import { EmptyStateComponent } from '../../shared/components/ui/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../shared/components/ui/loading-spinner/loading-spinner.component';
import { OpenStatusPipe } from '../../shared/pipes/open-status.pipe';
import { ProcedureListComponent } from './procedure-list.component';

type DetailState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; service: UniversityService; procedures: Procedure[] };

@Component({
  selector: 'app-service-detail-page',
  imports: [
    RouterLink,
    OpenStatusPipe,
    ProcedureListComponent,
    EmptyStateComponent,
    LoadingSpinnerComponent,
    IconComponent,
    ButtonComponent,
    CardComponent,
    StatusTonePipe,
    StatusBadgeComponent,
  ],
  templateUrl: './service-detail-page.component.html',
})
export class ServiceDetailPageComponent {
  private readonly api = inject(UniversityServiceApi);

  /** Bound automatically from the route parameter :id (withComponentInputBinding). */
  readonly id = input.required<string>();

  private readonly state = toSignal(
    toObservable(this.id).pipe(
      map(Number),
      switchMap((id): Observable<DetailState> =>
        forkJoin({
          service: this.api.getServiceById(id),
          procedures: this.api.getProceduresByService(id),
        }).pipe(
          map((result): DetailState => ({ status: 'ready', ...result })),
          catchError(() => of<DetailState>({ status: 'error' })),
          startWith<DetailState>({ status: 'loading' }),
        ),
      ),
    ),
    { initialValue: { status: 'loading' } as DetailState },
  );

  protected readonly status = computed(() => this.state().status);

  protected readonly service = computed(() => {
    const s = this.state();
    return s.status === 'ready' ? s.service : null;
  });

  protected readonly procedures = computed(() => {
    const s = this.state();
    return s.status === 'ready' ? s.procedures : [];
  });
}
