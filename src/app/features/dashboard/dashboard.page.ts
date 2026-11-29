import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardService } from './services/dashboard.service';
import {
  RecentActivityListComponent,
  UpcomingEventsListComponent,
  RecentRequestsListComponent,
  QuickActionsComponent,
} from './components/dashboard-sections';
import { StatisticsCardComponent } from '../../shared/components/ui/statistics-card/statistics-card.component';
type DashboardData =
  ReturnType<DashboardService['load']> extends import('rxjs').Observable<infer T> ? T : never;
@Component({
  selector: 'app-dashboard',
  imports: [
    RouterLink,
    StatisticsCardComponent,
    RecentActivityListComponent,
    UpcomingEventsListComponent,
    RecentRequestsListComponent,
    QuickActionsComponent,
  ],
  template: ` <div class="space-y-6">
    <h1 class="text-3xl font-bold text-primary">Student dashboard</h1>
    @if (error()) {
      <p role="alert" class="text-error">{{ error() }}</p>
      <button class="ud-button" (click)="load()">Retry</button>
    }
    @if (loading()) {
      <p role="status">Loading dashboard…</p>
    } @else if (data(); as d) {
      <p>Welcome back, {{ d.student.firstName }}. Here is your university activity.</p>
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <a routerLink="/requests"
          ><app-statistics-card
            [value]="'' + d.stats.requests"
            label="Active requests"
            icon="file-text" /></a
        ><a routerLink="/campus-life"
          ><app-statistics-card
            [value]="'' + d.stats.registrations"
            label="Event registrations"
            icon="calendar-days" /></a
        ><a routerLink="/announcements"
          ><app-statistics-card
            [value]="'' + d.stats.announcements"
            label="Unread announcements"
            icon="bell" /></a
        ><a routerLink="/lost-found/mine"
          ><app-statistics-card
            [value]="'' + d.stats.publications"
            label="Active publications"
            icon="search"
        /></a>
      </div>
      <app-quick-actions />
      <div class="grid gap-6 lg:grid-cols-2">
        <app-recent-activity-list [items]="d.activity" /><app-upcoming-events-list
          [events]="d.events"
        />
      </div>
      <app-recent-requests-list [requests]="d.requests" />
    }
  </div>`,
})
export class DashboardPage {
  private service = inject(DashboardService);
  readonly data = signal<DashboardData | null>(null);
  readonly loading = signal(false);
  readonly error = signal('');
  ngOnInit() {
    this.load();
  }
  load() {
    this.loading.set(true);
    this.error.set('');
    this.service.load().subscribe({
      next: (data) => {
        this.data.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Unable to load dashboard. Check that JSON Server is running.');
      },
    });
  }
}
