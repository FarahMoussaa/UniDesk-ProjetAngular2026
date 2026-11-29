import { inject, Injectable } from '@angular/core';
import { forkJoin, map, switchMap } from 'rxjs';
import { CurrentUserService } from '../../../core/services/current-user.service';
import {
  RequestService,
  EventService,
  AnnouncementService,
} from '../../../core/services/integration-contracts.service';
import { ActivityService } from '../../../core/services/activity.service';
import { LostFoundService } from '../../lost-found/services/lost-found.service';
@Injectable({ providedIn: 'root' })
export class DashboardService {
  private users = inject(CurrentUserService);
  private requests = inject(RequestService);
  private events = inject(EventService);
  private announcements = inject(AnnouncementService);
  private items = inject(LostFoundService);
  private activity = inject(ActivityService);
  load() {
    return this.users
      .getCurrentStudent()
      .pipe(
        switchMap((student) =>
          forkJoin({
            requests: this.requests.getMyRequests(student.id),
            events: this.events.getUpcomingEvents(),
            registrations: this.events.getMyRegistrations(student.id),
            unread: this.announcements.getUnreadCount(student.id),
            items: this.items.getItems({ studentId: student.id }),
          }).pipe(
            map((data) => ({
              ...data,
              student,
              activity: this.activity.merge(data.requests, data.registrations, data.items),
              stats: {
                requests: data.requests.filter((r) =>
                  ['pending', 'submitted', 'in-progress', 'in_progress'].includes(r.status),
                ).length,
                registrations: data.registrations.length,
                announcements: data.unread,
                publications: data.items.filter((i) => i.status === 'active').length,
              },
            })),
          ),
        ),
      );
  }
}
