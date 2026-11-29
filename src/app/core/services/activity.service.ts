import { Injectable } from '@angular/core';
import { ActivityItem, RequestSummary, EventRegistration } from '../models/dashboard.model';
import { LostFoundItem } from '../../features/lost-found/models/lost-found-item.model';
@Injectable({ providedIn: 'root' })
export class ActivityService {
  merge(
    requests: RequestSummary[],
    registrations: EventRegistration[],
    items: LostFoundItem[],
  ): ActivityItem[] {
    return [
      ...requests.map((r) => ({
        id: 'request-' + r.id,
        title: r.title,
        date: r.submittedAt,
        route: '/requests',
      })),
      ...registrations
        .filter((r) => r.createdAt)
        .map((r) => ({
          id: 'registration-' + r.id,
          title: 'Event registration',
          date: r.createdAt!,
          route: '/campus-life',
        })),
      ...items.map((i) => ({
        id: 'publication-' + i.id,
        title: i.title,
        date: i.updatedAt || i.createdAt,
        route: '/lost-found/' + i.id,
      })),
    ]
      .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
      .slice(0, 6);
  }
}
