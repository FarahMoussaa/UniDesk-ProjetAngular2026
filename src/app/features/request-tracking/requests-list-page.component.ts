import { DatePipe, KeyValuePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { REQUEST_STATUSES, RequestStatus } from '../../core/models/request.model';
import { RequestTrackingApi } from '../../core/services/request-tracking-api';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { IconComponent } from '../../shared/components/icon.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { TruncatePipe } from '../../shared/pipes/truncate.pipe';

@Component({
  selector: 'app-requests-list-page',
  imports: [
    DatePipe,
    KeyValuePipe,
    RouterLink,
    PageHeaderComponent,
    StatusBadgeComponent,
    EmptyStateComponent,
    IconComponent,
    TruncatePipe,
  ],
  template: `
    <app-page-header
      title="My Requests"
      description="Track and manage your administrative requests."
    >
      <a
        routerLink="/requests/new"
        class="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        <app-icon name="Plus" [size]="18" />
        New request
      </a>
    </app-page-header>

    @if (requests().length > 0) {
      <div class="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        @for (s of stats(); track s.label) {
          <div class="flex items-center gap-4 rounded-[14px] border border-border bg-surface p-4">
            <div
              class="flex size-11 shrink-0 items-center justify-center rounded-xl"
              [class]="s.tone"
            >
              <app-icon [name]="s.icon" [size]="22" />
            </div>
            <div>
              <p class="text-2xl font-bold text-primary">{{ s.value }}</p>
              <p class="text-xs text-muted">{{ s.label }}</p>
            </div>
          </div>
        }
      </div>
    }

    <div class="mb-4">
      <label for="request-search" class="sr-only">Search requests</label>
      <div class="relative">
        <app-icon
          name="Search"
          [size]="18"
          class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          id="request-search"
          type="search"
          placeholder="Search by reference, subject or procedure..."
          class="h-11 w-full rounded-lg border border-border bg-surface pl-10 pr-3 text-sm focus:border-primary focus:outline-none"
          [value]="search()"
          (input)="onSearch($event)"
        />
      </div>
    </div>

    <div class="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
      @for (entry of counts() | keyvalue: keepOrder; track entry.key) {
        <button
          type="button"
          [class]="chipClass(entry.key)"
          [attr.aria-pressed]="statusFilter() === entry.key"
          (click)="statusFilter.set(entry.key)"
        >
          {{ entry.key }}
          <span class="ml-1 text-xs opacity-70">{{ entry.value }}</span>
        </button>
      }
    </div>

    @if (loading() && requests().length === 0) {
      <div class="flex flex-col gap-3" aria-busy="true" aria-label="Loading requests">
        @for (n of skeletons; track n) {
          <div class="h-14 animate-pulse rounded-lg border border-border bg-surface"></div>
        }
      </div>
    } @else if (error()) {
      <app-empty-state
        title="Something went wrong"
        message="We could not load your requests. Make sure the API is running (npm run api)."
      />
    } @else if (requests().length === 0) {
      <app-empty-state
        title="No request yet"
        message="You have not submitted any request. Create your first one."
      >
        <a
          routerLink="/requests/new"
          class="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90"
        >
          New request
        </a>
      </app-empty-state>
    } @else if (filtered().length === 0) {
      <app-empty-state
        title="No matching request"
        message="Try another keyword or select another status."
      />
    } @else {
      <div class="overflow-x-auto rounded-[14px] border border-border bg-surface">
        <table class="w-full min-w-[760px] text-left text-sm">
          <thead
            class="border-b border-border bg-background text-[13px] font-medium text-secondary"
          >
            <tr>
              <th scope="col" class="px-4 py-3">Reference</th>
              <th scope="col" class="px-4 py-3">Procedure</th>
              <th scope="col" class="px-4 py-3">Subject</th>
              <th scope="col" class="px-4 py-3">Submitted</th>
              <th scope="col" class="px-4 py-3">Status</th>
              <th scope="col" class="px-4 py-3"><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border">
            @for (r of filtered(); track r.id) {
              <tr class="h-14 hover:bg-background">
                <td class="px-4 font-medium text-primary">{{ r.reference }}</td>
                <td class="px-4">{{ r.procedureTitle }}</td>
                <td class="px-4 text-muted" [attr.title]="r.subject">
                  {{ r.subject | truncate: 40 }}
                </td>
                <td class="whitespace-nowrap px-4 text-muted">
                  {{ r.createdAt | date: 'mediumDate' }}
                </td>
                <td class="px-4"><app-status-badge [status]="r.status" /></td>
                <td class="px-4 text-right">
                  <a
                    [routerLink]="['/requests', r.id]"
                    class="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-primary transition hover:bg-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    View
                  </a>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
})
export class RequestsListPageComponent {
  private readonly api = inject(RequestTrackingApi);

  // State lives in the service; the component only reads it.
  protected readonly requests = this.api.requests;
  protected readonly loading = this.api.loading;
  protected readonly error = this.api.error;

  protected readonly search = signal('');
  protected readonly statusFilter = signal<string>('All');
  protected readonly skeletons = [1, 2, 3, 4];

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
        tone: 'bg-primary/10 text-primary',
      },
      {
        label: 'In progress',
        value: c['Submitted'] + c['In review'],
        icon: 'Clock',
        tone: 'bg-warning/10 text-warning',
      },
      {
        label: 'Approved or completed',
        value: c['Approved'] + c['Completed'],
        icon: 'CircleCheck',
        tone: 'bg-success/10 text-success',
      },
      {
        label: 'Rejected',
        value: c['Rejected'],
        icon: 'CircleAlert',
        tone: 'bg-error/10 text-error',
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

  /** keyvalue sorts keys alphabetically by default; this keeps the original order. */
  protected readonly keepOrder = (): number => 0;

  constructor() {
    this.api.loadRequests();
  }

  protected onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  protected chipClass(key: string): string {
    const base =
      'rounded-full border px-4 py-1.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary';
    return this.statusFilter() === key
      ? `${base} border-primary bg-primary text-white`
      : `${base} border-border bg-surface text-secondary hover:border-primary/40 hover:text-primary`;
  }
}
