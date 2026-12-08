import { StatusTonePipe } from '../../shared/pipes/status-tone.pipe';
import { Component, input } from '@angular/core';

import { RequestHistoryEntry } from '../../core/models/request.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { AppDatePipe } from '../../shared/pipes/app-date.pipe';
import { TONE_DOT_CLASSES, statusTone } from '../../shared/utils/status-tone';
@Component({
  selector: 'app-request-timeline',
  imports: [StatusBadgeComponent, AppDatePipe, StatusTonePipe],
  template: `
    <ol class="ml-3 border-l border-border">
      @for (entry of history(); track $index) {
        <li class="relative ml-6 pb-6 last:pb-0">
          <span
            class="absolute -left-[31px] top-1 size-3.5 rounded-full border-2 border-surface"
            [class]="dotClass(entry.status)"
            aria-hidden="true"
          ></span>
          <div class="flex flex-wrap items-center gap-2">
            <app-status-badge [label]="entry.status" [tone]="entry.status | statusTone" />
            <span class="text-xs text-muted">
              {{ entry.date | appDate }}
            </span>
          </div>
          <p class="mt-1 text-sm">{{ entry.note }}</p>
        </li>
      }
    </ol>
  `,
})
export class RequestTimelineComponent {
  readonly history = input.required<RequestHistoryEntry[]>();

  protected dotClass(status: string): string {
    return TONE_DOT_CLASSES[statusTone(status)];
  }
}
