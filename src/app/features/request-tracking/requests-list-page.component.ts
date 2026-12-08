import { CardComponent } from '../../shared/components/card/card.component';
import { LoadingSpinnerComponent } from '../../shared/components/ui/loading-spinner/loading-spinner.component';
import { StatisticsCardComponent } from '../../shared/components/ui/statistics-card/statistics-card.component';
import { SearchBarComponent } from '../../shared/components/search-bar/search-bar';
import { FilterChipComponent } from '../../shared/components/filter-chip/filter-chip.component';
import { StatusTonePipe } from '../../shared/pipes/status-tone.pipe';

import { ButtonComponent } from '../../shared/components/button/button.component';
import { FormLinkDirective } from '../../shared/directives/form-link.directive';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import { AppDatePipe } from '../../shared/pipes/app-date.pipe';
import { KeyValuePipe } from '@angular/common';
import { Component, computed, inject, signal, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { REQUEST_STATUSES, RequestStatus } from '../../core/models/request.model';
import { RequestTrackingApi } from '../../core/services/request-tracking-api';
import { EmptyStateComponent } from '../../shared/components/ui/empty-state/empty-state.component';
import { IconComponent } from '../../shared/components/icon.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { TruncatePipe } from '../../shared/pipes/truncate.pipe';

@Component({
  selector: 'app-requests-list-page',
  imports: [
    FormLinkDirective,
    PaginationComponent,
    AppDatePipe,
    KeyValuePipe,
    RouterLink,
    PageHeaderComponent,
    StatusBadgeComponent,
    EmptyStateComponent,
    IconComponent,
    TruncatePipe,
    ButtonComponent,
    StatusTonePipe,
    FilterChipComponent,
    SearchBarComponent,
    StatisticsCardComponent,
    LoadingSpinnerComponent,
    CardComponent,
  ],
  templateUrl: './requests-list-page.component.html',
})
export class RequestsListPageComponent {
  private readonly api = inject(RequestTrackingApi);

  // State lives in the service; the component only reads it.
  protected readonly requests = this.api.requests;
  protected readonly loading = this.api.loading;
  protected readonly error = this.api.error;

  protected readonly search = signal('');
  protected readonly statusFilter = signal<string>('All');

  /** { All: 4, Submitted: 1, 'In review': 1, ... } displayed with the keyvalue pipe. */
  protected readonly counts = computed(() => {
    const counts: Record<string, number> = { All: this.requests().length };
    for (const status of REQUEST_STATUSES) counts[status] = 0;
    for (const r of this.requests()) counts[r.status]++;
    return counts;
  });

  protected readonly stats = computed(() => {
    const c = this.counts();
    return [
      {
        label: 'Total requests',
        value: c['All'],
        icon: 'Inbox',
        tone: 'brand' as const,
      },
      {
        label: 'In progress',
        value: c['Submitted'] + c['In review'],
        icon: 'Clock',
        tone: 'warning' as const,
      },
      {
        label: 'Approved or completed',
        value: c['Approved'] + c['Completed'],
        icon: 'CircleCheck',
        tone: 'success' as const,
      },
      {
        label: 'Rejected',
        value: c['Rejected'],
        icon: 'CircleAlert',
        tone: 'error' as const,
      },
    ];
  });

  protected readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    const status = this.statusFilter() as 'All' | RequestStatus;
    return this.requests().filter(
      (r) =>
        (status === 'All' || r.status === status) &&
        (!term ||
          [r.reference, r.subject, r.procedureTitle].some((text) =>
            text.toLowerCase().includes(term),
          )),
    );
  });

  protected readonly pageSize = 6;
  protected readonly page = linkedSignal({
    source: () => [this.search(), this.statusFilter()],
    computation: () => 1,
  });
  protected readonly currentPage = computed(() =>
    Math.min(this.page(), Math.max(1, Math.ceil(this.filtered().length / this.pageSize))),
  );
  protected readonly pagedRequests = computed(() =>
    this.filtered().slice(
      (this.currentPage() - 1) * this.pageSize,
      this.currentPage() * this.pageSize,
    ),
  );

  /** keyvalue sorts keys alphabetically by default; this keeps the original order. */
  protected readonly keepOrder = (): number => 0;

  constructor() {
    this.api.loadRequests();
  }
}
