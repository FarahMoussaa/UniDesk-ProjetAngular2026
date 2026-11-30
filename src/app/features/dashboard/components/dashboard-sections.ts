import { Component, Input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ActivityItem } from '../../../core/models/dashboard.model';
import { CampusEvent } from '../../../core/models/event.model';
import { AdministrativeRequest } from '../../../core/models/request.model';
import { TimeAgoPipe } from '../../../shared/pipes/time-ago.pipe';
import { HighlightRecentDirective } from '../../../shared/directives/highlight-recent.directive';
import { StatusBadgeComponent } from '../../../shared/components/status-badge.component';
@Component({
  selector: 'app-recent-activity-list',
  imports: [RouterLink, TimeAgoPipe, HighlightRecentDirective],
  template: `<section class="ud-panel">
    <h2 class="ud-heading">Recent activity</h2>
    @for (item of items; track item.id) {
      <a
        class="block border-b border-border py-3"
        [routerLink]="item.route"
        [appHighlightRecent]="item.date"
        >{{ item.title }} <span class="block text-sm text-muted">{{ item.date | timeAgo }}</span></a
      >
    } @empty {
      <p>No recent activity.</p>
    }
  </section>`,
})
export class RecentActivityListComponent {
  @Input() items: ActivityItem[] = [];
}
@Component({
  selector: 'app-upcoming-events-list',
  imports: [DatePipe, RouterLink],
  template: `<section class="ud-panel">
    <h2 class="ud-heading">Upcoming events</h2>
    @for (event of events.slice(0, 3); track event.id) {
      <a [routerLink]="['/campus-life/events', event.id]" class="block border-b border-border py-3"
        >{{ event.title
        }}<span class="block text-sm text-muted"
          >{{ event.startDate | date: 'medium' }} · {{ event.location }}</span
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
@Component({
  selector: 'app-recent-requests-list',
  imports: [StatusBadgeComponent, RouterLink],
  template: `<section class="ud-panel">
    <h2 class="ud-heading">Recent requests</h2>
    @for (request of requests.slice(0, 3); track request.id) {
      <div class="flex justify-between gap-3 border-b border-border py-3">
        <a [routerLink]="['/requests', request.id]">{{ request.subject }}</a><app-status-badge
          [status]="request.status"
        />
      </div>
    } @empty {
      <p>No requests yet.</p>
    }
  </section>`,
})
export class RecentRequestsListComponent {
  @Input() requests: AdministrativeRequest[] = [];
}
@Component({
  selector: 'app-quick-actions',
  imports: [RouterLink],
  template: `<section class="ud-panel">
    <h2 class="ud-heading">Quick actions</h2>
    <div class="flex flex-wrap gap-3">
      <a class="ud-button" routerLink="/services">Browse services</a
      ><a class="ud-button" routerLink="/campus-life">Campus events</a
      ><a class="ud-button" routerLink="/lost-found/new">New publication</a
      ><a class="ud-button" routerLink="/requests">My requests</a>
    </div>
  </section>`,
})
export class QuickActionsComponent {}
