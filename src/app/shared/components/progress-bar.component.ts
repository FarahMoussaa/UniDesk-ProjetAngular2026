import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { StatusTone } from '../utils/status-tone';
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-progress-bar',
  host: { class: 'block' },
  template: `@if (showLabel()) {
      <div class="flex items-center justify-between gap-3 text-sm mb-2">
        <span class="text-secondary">{{ label() }}</span><span class="font-medium text-primary">{{
          valueText() || percent() + '%'
        }}</span>
      </div>
    }
    <div
      class="track"
      role="progressbar"
      aria-valuemin="0"
      aria-valuemax="100"
      [attr.aria-valuenow]="percent()"
      [attr.aria-label]="label()"
    >
      <div class="fill" [style.width.%]="percent()" [style.background-color]="barColor()"></div>
    </div>`,
  styles: [
    `
      @layer components {
        .track {
          height: 8px;
          border-radius: 999px;
          background: var(--color-border);
          overflow: hidden;
        }
        .fill {
          height: 100%;
          border-radius: 999px;
          transition: width 0.2s;
        }
        @media (prefers-reduced-motion: reduce) {
          .fill {
            transition: none;
          }
        }
      }
    `,
  ],
})
export class ProgressBarComponent {
  readonly value = input.required<number>();
  readonly label = input('Progress');
  readonly showLabel = input(true);
  readonly valueText = input('');
  readonly tone = input<StatusTone | 'auto' | 'accent' | 'primary'>('auto');
  readonly percent = computed(() =>
    Math.max(0, Math.min(100, Number.isFinite(this.value()) ? this.value() : 0)),
  );
  readonly barColor = computed(() => {
    const tone = this.tone();
    if (tone === 'auto')
      return this.percent() < 34
        ? 'var(--color-error)'
        : this.percent() <= 66
          ? 'var(--color-warning)'
          : 'var(--color-success)';
    return 'var(--color-' + (tone === 'neutral' ? 'secondary' : tone) + ')';
  });
}
