import { Component, Input } from '@angular/core';
import { DashboardSnapshot } from '../../../core/models/dashboard.model';
@Component({
  selector: 'app-dashboard-charts',
  template: ` <div class="grid gap-6 xl:grid-cols-2">
    <section class="ud-panel">
      <div class="flex justify-between gap-3">
        <div>
          <h2 class="ud-heading mb-1">Requests at a glance</h2>
          <p class="text-sm text-secondary">All your administrative requests by status</p>
        </div>
        <span class="text-2xl font-bold text-primary">{{ data.requests.length }}</span>
      </div>
      <div class="space-y-4 mt-6" role="img" [attr.aria-label]="statusSummary()">
        @for (row of data.requestStatuses; track row.label) {
          <div>
            <div class="flex justify-between text-sm mb-2">
              <span>{{ row.label }}</span
              ><strong>{{ row.value }}</strong>
            </div>
            <div class="h-2.5 rounded-full bg-border overflow-hidden">
              <div
                class="h-full rounded-full"
                [style.width.%]="
                  data.requests.length ? (row.value / data.requests.length) * 100 : 0
                "
                [style.background]="statusColor(row.label)"
              ></div>
            </div>
          </div>
        }
      </div>
    </section>
    <section class="ud-panel">
      <h2 class="ud-heading mb-1">Your campus rhythm</h2>
      <p class="text-sm text-secondary">
        New requests, registrations and publications · last 6 months
      </p>
      <div class="chart-grid mt-7" role="img" [attr.aria-label]="monthlySummary()">
        @for (month of data.monthlyActivity; track month.label) {
          <div class="month">
            <div class="bars">
              <span
                class="bar request"
                [style.height.%]="(month.requests / max()) * 100"
                [attr.title]="month.requests + ' requests'"
              ></span
              ><span
                class="bar registration"
                [style.height.%]="(month.registrations / max()) * 100"
                [attr.title]="month.registrations + ' registrations'"
              ></span
              ><span
                class="bar publication"
                [style.height.%]="(month.publications / max()) * 100"
                [attr.title]="month.publications + ' publications'"
              ></span>
            </div>
            <span class="text-xs text-secondary mt-2">{{ month.label }}</span>
          </div>
        }
      </div>
      <div class="flex flex-wrap gap-4 text-xs text-secondary mt-5">
        <span><i class="legend request"></i>Requests</span
        ><span><i class="legend registration"></i>Registrations</span
        ><span><i class="legend publication"></i>Publications</span>
      </div>
      <details class="mt-4 text-sm">
        <summary class="cursor-pointer text-primary">View chart data</summary>
        <div class="overflow-x-auto mt-3">
          <table class="w-full text-left text-xs">
            <thead>
              <tr>
                <th>Month</th>
                <th>Requests</th>
                <th>Registrations</th>
                <th>Publications</th>
              </tr>
            </thead>
            <tbody>
              @for (m of data.monthlyActivity; track m.label) {
                <tr class="border-t border-border">
                  <td class="py-2">{{ m.label }}</td>
                  <td>{{ m.requests }}</td>
                  <td>{{ m.registrations }}</td>
                  <td>{{ m.publications }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </details>
    </section>
  </div>`,
  styles: [
    `
      .chart-grid {
        display: grid;
        grid-template-columns: repeat(6, minmax(0, 1fr));
        gap: 10px;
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
  statusColor(status: string): string {
    return status === 'Rejected'
      ? 'var(--color-error)'
      : status === 'Completed'
        ? 'var(--color-success)'
        : status === 'In review'
          ? 'var(--color-warning)'
          : 'var(--color-primary)';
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
