import { NgStyle, PercentPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-progress-bar',
  imports: [NgStyle, PercentPipe],
  template: `
    <div class="flex items-center justify-between text-[13px] font-medium">
      <span class="text-secondary">{{ label() }}</span>
      <span class="text-primary">{{ value() / 100 | percent }}</span>
    </div>
    <div
      class="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-border"
      role="progressbar"
      aria-valuemin="0"
      aria-valuemax="100"
      [attr.aria-valuenow]="value()"
      [attr.aria-label]="label()"
    >
      <div
        class="h-full rounded-full transition-all duration-300"
        [ngStyle]="{ width: value() + '%', 'background-color': barColor() }"
      ></div>
    </div>
  `,
})
export class ProgressBarComponent {
  readonly value = input.required<number>();
  readonly label = input('Progress');

  /** Red under 34 %, orange up to 66 %, green above. */
  protected readonly barColor = computed(() => {
    const v = this.value();
    if (v < 34) return 'var(--color-error)';
    if (v <= 66) return 'var(--color-warning)';
    return 'var(--color-success)';
  });
}
