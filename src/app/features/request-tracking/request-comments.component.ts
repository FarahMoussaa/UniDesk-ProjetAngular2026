import { Component, input } from '@angular/core';

import { RequestComment } from '../../core/models/request.model';
import { TimeAgoPipe } from '../../shared/pipes/time-ago.pipe';

@Component({
  selector: 'app-request-comments',
  imports: [TimeAgoPipe],
  template: `
    @if (comments().length === 0) {
      <p class="rounded-lg bg-background p-4 text-sm text-muted">
        No comment yet. The administration will write here if it needs something from you.
      </p>
    } @else {
      <ul class="flex flex-col gap-3">
        @for (comment of comments(); track comment.id) {
          <li class="flex gap-3 rounded-lg bg-background p-4">
            <div
              class="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white"
              aria-hidden="true"
            >
              {{ comment.author.charAt(0) }}
            </div>
            <div class="min-w-0">
              <p class="text-sm font-semibold text-primary">
                {{ comment.author }}
                <span class="ml-1 text-xs font-normal text-muted">{{
                  comment.date | timeAgo
                }}</span>
              </p>
              <p class="mt-1 text-sm leading-relaxed">{{ comment.message }}</p>
            </div>
          </li>
        }
      </ul>
    }
  `,
})
export class RequestCommentsComponent {
  readonly comments = input.required<RequestComment[]>();
}
