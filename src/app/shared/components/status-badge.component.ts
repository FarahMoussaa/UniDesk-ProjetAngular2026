import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { NgClass } from '@angular/common';
import { StatusTone, TONE_BADGE_CLASSES } from '../utils/status-tone';
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-status-badge',
  imports: [NgClass],
  template: `<span class="badge" [ngClass]="classes">
    @if (dot) {
      <span class="badge-dot"></span>
    }
    {{ label }}</span
  >`,
  styles: [
    `
      @layer components {
        .badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          max-width: 100%;
          border-radius: 999px;
          padding: 4px 10px;
          font-size: 12px;
          font-weight: 600;
          line-height: 1.4;
        }
        .badge-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
        }
      }
    `,
  ],
})
export class StatusBadgeComponent {
  @Input() label = '';
  @Input() tone: StatusTone = 'neutral';
  @Input() dot = false;
  get classes(): string {
    return (
      'badge-' + this.label.toLowerCase().replaceAll(' ', '-') + ' ' + TONE_BADGE_CLASSES[this.tone]
    );
  }
}
