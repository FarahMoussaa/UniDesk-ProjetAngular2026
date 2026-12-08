import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AppDatePipe } from '../../pipes/app-date.pipe';
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'div[appCardHeader]',
  imports: [DatePipe, AppDatePipe],
  template: `<ng-content />
    @if (date(); as value) {
      <time class="header-date" [attr.datetime]="value" [attr.aria-label]="value | appDate">
        <span class="date-day">{{ value | date: 'dd' }}</span>
        <span class="date-month">{{ value | date: 'MMM' : undefined : 'en-US' }}</span>
      </time>
    }`,
  host: { class: 'card-header', '[attr.data-variant]': 'variant()' },
  styles: [
    `
      @layer components {
        :host {
          position: relative;
          display: block;
          padding: 16px;
          border-bottom: 1px solid var(--color-border);
        }
        :host([data-variant='brand']) {
          height: 96px;
          background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
          color: white;
        }
        .header-date {
          display: inline-flex;
          align-items: baseline;
          gap: 7px;
          margin-top: 10px;
          color: inherit;
          font-variant-numeric: tabular-nums;
        }
        :host([data-variant='brand']) .header-date {
          position: absolute;
          left: 16px;
          bottom: 12px;
          margin-top: 0;
        }
        .date-day {
          font-size: 34px;
          font-weight: 750;
          line-height: 1;
          letter-spacing: -0.04em;
        }
        .date-month {
          font-size: 12px;
          font-weight: 600;
          line-height: 1;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          opacity: 0.9;
        }
      }
    `,
  ],
})
export class CardHeaderComponent {
  readonly variant = input<'plain' | 'brand'>('plain');
  readonly date = input<string | null>(null);
}
