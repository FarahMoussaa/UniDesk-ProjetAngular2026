import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardChartsComponent } from './components/dashboard-charts.component';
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
    DashboardChartsComponent,
    StatisticsCardComponent,
    RecentActivityListComponent,
    UpcomingEventsListComponent,
    RecentRequestsListComponent,
    QuickActionsComponent,
  ],
  template: ` <div class="space-y-6">
    <header
      class="rounded-card border border-border bg-surface p-6 sm:p-8 flex flex-wrap justify-between gap-4"
    >
      <div>
        <p class="text-xs uppercase tracking-widest text-secondary font-semibold mb-2">
          Your university, connected
        </p>
        <h1 class="text-3xl font-bold text-primary">Student dashboard</h1>
        <p class="text-secondary mt-2">A clear view of your requests, campus life and community.</p>
      </div>
      <button class="btn-secondary self-center" (click)="load()" [disabled]="loading()">
        Refresh overview
      </button>
    </header>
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
      <div class="grid gap-4 sm:grid-cols-3">
        <a routerLink="/services" class="ud-panel"
          ><p class="text-sm text-secondary">Available university services</p>
          <strong class="text-2xl text-primary">{{ d.stats.services }}</strong></a
        ><a routerLink="/checklist" class="ud-panel"
          ><p class="text-sm text-secondary">Required documents prepared</p>
          <strong class="text-2xl text-primary"
            >{{ d.checklist.done }} / {{ d.checklist.total }}</strong
          >
          <div class="h-2 bg-border rounded mt-3 overflow-hidden">
            <div class="h-full bg-accent" [style.width.%]="d.stats.checklistPercent"></div></div></a
        ><a routerLink="/notifications" class="ud-panel"
          ><p class="text-sm text-secondary">Unread notifications</p>
          <strong class="text-2xl text-primary">{{ d.stats.notifications }}</strong></a
        >
      </div>
      <app-dashboard-charts [data]="d" />
      <app-quick-actions />
      <div class="grid gap-6 lg:grid-cols-2">
        <app-recent-activity-list [items]="d.activity" /><app-upcoming-events-list
          [events]="d.events"
        />
      </div>
      <div class="grid gap-6 lg:grid-cols-2">
        <app-recent-requests-list [requests]="d.requests" />
        <section class="ud-panel">
          <h2 class="ud-heading">Announcements to catch up on</h2>
          @for (notice of d.notices; track notice.title) {
            <a
              class="block py-3 border-b border-border text-sm text-primary"
              [routerLink]="notice.route"
              >{{ notice.title }}</a
            >
          } @empty {
            <p class="text-secondary text-sm">You're all caught up.</p>
          }
        </section>
      </div>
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
