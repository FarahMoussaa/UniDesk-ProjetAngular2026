import { ProgressBarComponent } from '../../../shared/components/progress-bar.component';
import { StatusTonePipe } from '../../../shared/pipes/status-tone.pipe';
import { CardComponent } from '../../../shared/components/card/card.component';
import { Component, Input } from '@angular/core';
import { DashboardSnapshot } from '../../../core/models/dashboard.model';
@Component({
  imports: [CardComponent, StatusTonePipe, ProgressBarComponent],
  selector: 'app-dashboard-charts',
  templateUrl: './dashboard-charts.component.html',
  styles: [
    `
      .chart-grid {
        display: grid;
        grid-template-columns: repeat(6, minmax(0, 1fr));
        gap: 10px;
      }
      @media (max-width: 640px) {
        .month > span {
          writing-mode: vertical-rl;
          margin-top: 12px;
          white-space: nowrap;
        }
      }
      .month {
        display: flex;
        flex-direction: column;
        align-items: center;
      }
      .bars {
        height: 168px;
        width: 100%;
        display: flex;
        align-items: flex-end;
        justify-content: center;
        gap: 4px;
        border-bottom: 1px solid var(--color-border);
        background: repeating-linear-gradient(
          to top,
          transparent 0,
          transparent 40px,
          var(--color-border) 41px,
          transparent 42px
        );
      }
      .bar {
        width: 23%;
        max-width: 22px;
        border-radius: 4px 4px 0 0;
        min-height: 0;
      }
      .request {
        background: var(--color-primary);
      }
      .registration {
        background: var(--color-accent);
      }
      .publication {
        background: var(--color-secondary);
      }
      .legend {
        display: inline-block;
        width: 9px;
        height: 9px;
        border-radius: 2px;
        margin-right: 5px;
      }
      th {
        font-weight: 600;
        padding-bottom: 8px;
      }
    `,
  ],
})
export class DashboardChartsComponent {
  @Input({ required: true }) data!: DashboardSnapshot;
  max(): number {
    return Math.max(
      1,
      ...this.data.monthlyActivity.flatMap((m) => [m.requests, m.registrations, m.publications]),
    );
  }

  statusSummary(): string {
    return this.data.requestStatuses.map((r) => r.label + ': ' + r.value).join(', ');
  }
  monthlySummary(): string {
    return this.data.monthlyActivity
      .map(
        (m) =>
          `${m.label}: ${m.requests} requests, ${m.registrations} registrations, ${m.publications} publications`,
      )
      .join('; ');
  }
}
