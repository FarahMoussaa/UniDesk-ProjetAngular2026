import { Injectable } from '@angular/core';
import { ActivityItem } from '../models/dashboard.model';
import { AdministrativeRequest } from '../models/request.model';
import { Registration } from '../models/registration.model';
import { LostFoundItem } from '../../features/lost-found/models/lost-found-item.model';
@Injectable({ providedIn: 'root' })
export class ActivityService {
  merge(
    requests: AdministrativeRequest[],
    registrations: Registration[],
    items: LostFoundItem[],
  ): ActivityItem[] {
    return [
      ...requests.map((r) => ({
        id: 'request-' + r.id,
        title: r.subject,
        date: r.updatedAt || r.createdAt,
        route: '/requests/' + r.id,
      })),
      ...registrations.map((r) => ({
        id: 'registration-' + r.id,
        title: 'Event registration',
        date: r.createdAt,
        route: '/campus-life/events/' + r.eventId,
      })),
      ...items.map((i) => ({
        id: 'publication-' + i.id,
        title: i.title,
        date: i.updatedAt || i.createdAt,
        route: '/lost-found/' + i.id,
      })),
    ]
      .filter((a) => Number.isFinite(Date.parse(a.date)))
      .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
      .slice(0, 8);
  }
}
