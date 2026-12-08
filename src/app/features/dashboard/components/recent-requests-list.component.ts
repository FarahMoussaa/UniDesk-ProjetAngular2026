import { CardComponent } from '../../../shared/components/card/card.component';
import { StatusTonePipe } from '../../../shared/pipes/status-tone.pipe';

import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AdministrativeRequest } from '../../../core/models/request.model';

import { StatusBadgeComponent } from '../../../shared/components/status-badge.component';
@Component({
  host: { class: 'block h-full' },
  selector: 'app-recent-requests-list',
  imports: [StatusBadgeComponent, RouterLink, StatusTonePipe, CardComponent],
  template: `<section appCard class="ud-panel" padding="md">
    <h2 class="ud-heading">Recent requests</h2>
    @for (request of requests.slice(0, 3); track request.id) {
      <div class="flex justify-between gap-3 border-b border-border py-3">
        <a [routerLink]="['/requests', request.id]">{{ request.subject }}</a><app-status-badge
          [label]="request.status"
          [tone]="request.status | statusTone"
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
