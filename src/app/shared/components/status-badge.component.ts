import { Component, Input } from '@angular/core';
import { NgClass, TitleCasePipe } from '@angular/common';
import { statusTone, TONE_BADGE_CLASSES } from '../utils/status-tone';
export type BadgeVariant = string;
@Component({
  selector: 'app-status-badge',
  imports: [NgClass, TitleCasePipe],
  template: `<span
    class="badge inline-flex rounded-full px-2.5 py-1 text-xs font-semibold"
    [ngClass]="classes"
    >{{ status | titlecase }}</span
  >`,
})
export class StatusBadgeComponent {
  @Input() status = 'active';
  get classes(): string {
    return (
      'badge-' +
      this.status.toLowerCase().replaceAll(' ', '-') +
      ' ' +
      TONE_BADGE_CLASSES[statusTone(this.status)]
    );
  }
}
