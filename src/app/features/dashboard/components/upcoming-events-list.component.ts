import { CardComponent } from '../../../shared/components/card/card.component';

import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CampusEvent } from '../../../core/models/event.model';

import { AppDatePipe } from '../../../shared/pipes/app-date.pipe';

@Component({
  host: { class: 'block h-full' },
  selector: 'app-upcoming-events-list',
  imports: [AppDatePipe, RouterLink, CardComponent],
  template: `<section appCard class="ud-panel" padding="md">
    <h2 class="ud-heading">Upcoming events</h2>
    @for (event of events.slice(0, 3); track event.id) {
      <a [routerLink]="['/campus-life/events', event.id]" class="block border-b border-border py-3"
        >{{ event.title
        }}<span class="block text-sm text-muted"
          >{{ event.startDate | appDate }} · {{ event.location }}</span
        ></a
      >
    } @empty {
      <p>No upcoming events.</p>
    }
  </section>`,
})
export class UpcomingEventsListComponent {
  @Input() events: CampusEvent[] = [];
}
