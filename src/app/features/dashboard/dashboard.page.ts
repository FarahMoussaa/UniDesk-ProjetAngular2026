import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DashboardSnapshot } from '../../core/models/dashboard.model';
import { LoadingSpinnerComponent } from '../../shared/components/ui/loading-spinner/loading-spinner.component';
import { FeedbackMessageComponent } from '../../shared/components/feedback/feedback-message.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';

import { ButtonComponent } from '../../shared/components/button/button.component';
import { DestroyRef, Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardChartsComponent } from './components/dashboard-charts.component';
import { DashboardService } from './services/dashboard.service';
import { UpcomingEventsListComponent } from './components/upcoming-events-list.component';
import { RecentRequestsListComponent } from './components/recent-requests-list.component';
import { QuickActionsComponent } from './components/quick-actions.component';
import { StatisticsCardComponent } from '../../shared/components/ui/statistics-card/statistics-card.component';
@Component({
  selector: 'app-dashboard',
  imports: [
    RouterLink,
    DashboardChartsComponent,
    StatisticsCardComponent,
    UpcomingEventsListComponent,
    RecentRequestsListComponent,
    QuickActionsComponent,
    ButtonComponent,
    PageHeaderComponent,
    FeedbackMessageComponent,
    LoadingSpinnerComponent,
  ],
  styles: [
    ':host {display:block} .dashboard-layout {display:flex;flex-direction:column;gap:24px} @media(min-width:1024px){.dashboard-layout{gap:32px}}',
  ],
  templateUrl: './dashboard.page.html',
})
export class DashboardPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly service = inject(DashboardService);
  readonly data = signal<DashboardSnapshot | null>(null);
  readonly loading = signal(false);
  readonly error = signal('');
  ngOnInit(): void {
    this.load();
  }
  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.service
      .load()
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (data) => {
          this.data.set(data);
        },
        error: () => {
          this.error.set('Unable to load dashboard. Check that JSON Server is running.');
        },
      });
  }
}
