import { Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import { IconComponent } from '../../shared/components/icon.component';
import { Procedure, UniversityService } from '../../core/models/service.model';
import { UniversityServiceApi } from '../../core/services/university-service-api';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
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
    IconComponent, // <-- à ajouter
  ],
  template: `
    <a
      routerLink="/services"
      class="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-secondary hover:text-primary"
    >
      <app-icon name="ArrowLeft" [size]="16" />
      Back to services
    </a>

    @switch (status()) {
      @case ('loading') {
        <app-loading-spinner />
      }
      @case ('error') {
        <app-empty-state
          title="Service not found"
          message="This service does not exist or could not be loaded."
        >
          <a
            routerLink="/services"
            class="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90"
          >
            Back to services
          </a>
        </app-empty-state>
      }
      @case ('ready') {
        @if (service(); as s) {
          <section class="rounded-[14px] border border-border bg-surface p-6">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p class="text-xs font-medium tracking-wide text-secondary">{{ s.category }}</p>
                <h1 class="mt-1 text-[28px] font-bold text-primary">{{ s.name }}</h1>
              </div>
              @let openNow = s.openingHours | openStatus;
              <span
                class="rounded-full px-3 py-1 text-xs font-medium"
                [class]="
                  openNow === 'Open now' ? 'bg-success/10 text-success' : 'bg-border text-muted'
                "
              >
                {{ openNow }}
              </span>
            </div>

            <p class="mt-4 text-sm leading-relaxed text-muted">{{ s.description }}</p>

            <dl class="mt-6 grid gap-6 border-t border-border pt-6 sm:grid-cols-3">
              <div>
                <dt class="text-[13px] font-medium text-secondary">Location</dt>
                <dd class="mt-1 text-sm">{{ s.location }}</dd>
              </div>
              <div>
                <dt class="text-[13px] font-medium text-secondary">Contact</dt>
                <dd class="mt-1 text-sm">
                  <a [href]="'mailto:' + s.contactEmail" class="text-primary underline">
                    {{ s.contactEmail }}
                  </a>
                </dd>
              </div>
              <div>
                <dt class="text-[13px] font-medium text-secondary">Opening hours</dt>
                <dd class="mt-1 space-y-1 text-sm">
                  @for (h of s.openingHours; track h.day) {
                    <div class="flex justify-between gap-4">
                      <span>{{ h.day }}</span>
                      <span class="text-muted">{{ h.hours }}</span>
                    </div>
                  }
                </dd>
              </div>
            </dl>
          </section>

          <section class="mt-8">
            <h2 class="mb-4 text-xl font-semibold text-primary">Available procedures</h2>
            <app-procedure-list [procedures]="procedures()" />
          </section>
        }
      }
    }
  `,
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
