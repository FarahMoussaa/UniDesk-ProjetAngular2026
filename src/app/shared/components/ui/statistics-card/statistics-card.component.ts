import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CardComponent } from '../../card/card.component';
import { IconComponent } from '../../icon.component';
import { ProgressBarComponent } from '../../progress-bar.component';
import { StatusTone, TONE_BADGE_CLASSES } from '../../../utils/status-tone';
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-statistics-card',
  imports: [CardComponent, IconComponent, ProgressBarComponent],
  host: { class: 'block h-full' },
  template: `<article
    appCard
    padding="sm"
    [layout]="layout === 'horizontal' ? 'flex' : 'column'"
    [fill]="true"
    class="gap-3"
    [class.items-center]="layout === 'horizontal'"
  >
    @if (icon) {
      <span
        class="stat-icon"
        [class]="tone === 'brand' ? 'bg-primary/10 text-primary' : tones[tone]"
        ><app-icon [name]="icon" [size]="22"
      /></span>
    }
    <div class="min-w-0">
      <p class="text-2xl font-bold text-primary">{{ value }}</p>
      <p class="mt-1 text-sm text-secondary">{{ label }}</p>
      @if (description) {
        <p class="mt-1 text-xs text-secondary">{{ description }}</p>
      }
    </div>
    @if (progress !== null) {
      <app-progress-bar
        class="w-full mt-2"
        [value]="progress"
        [label]="label"
        [showLabel]="false"
        tone="accent"
      />
    }
  </article>`,
  styles: [
    `
      @layer components {
        .stat-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 42px;
          height: 42px;
          border-radius: 10px;
          flex-shrink: 0;
        }
      }
    `,
  ],
})
export class StatisticsCardComponent {
  @Input() value: string | number = 0;
  @Input() label = '';
  @Input() icon = '';
  @Input() description = '';
  @Input() tone: StatusTone | 'brand' = 'brand';
  @Input() layout: 'vertical' | 'horizontal' = 'vertical';
  @Input() progress: number | null = null;
  readonly tones = TONE_BADGE_CLASSES;
}
