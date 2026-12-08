import { formatDate } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { forkJoin, map, switchMap, Observable } from 'rxjs';
import { CurrentUserService } from '../../../core/services/current-user.service';
import { RequestTrackingApi } from '../../../core/services/request-tracking-api';
import { EventService } from '../../../core/services/event.service';
import { AnnouncementService } from '../../../core/services/announcement.service';
import { NotificationService } from '../../../core/services/notification.service';
import { UniversityServiceApi } from '../../../core/services/university-service-api';
import { DocumentChecklistApi } from '../../../core/services/document-checklist-api';
import { ActivityService } from '../../../core/services/activity.service';
import { LostFoundService } from '../../lost-found/services/lost-found.service';
import { DashboardSnapshot, MonthlyActivity } from '../../../core/models/dashboard.model';
import { REQUEST_STATUSES } from '../../../core/models/request.model';
import { computeProgress } from '../../../core/utils/checklist.utils';
@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly users = inject(CurrentUserService);
  private readonly requests = inject(RequestTrackingApi);
  private readonly events = inject(EventService);
  private readonly announcements = inject(AnnouncementService);
  private readonly notifications = inject(NotificationService);
  private readonly services = inject(UniversityServiceApi);
  private readonly checklists = inject(DocumentChecklistApi);
  private readonly items = inject(LostFoundService);
  private readonly activity = inject(ActivityService);
  load(): Observable<DashboardSnapshot> {
    return this.users.getCurrentStudent().pipe(
      switchMap((student) =>
        forkJoin({
          requests: this.requests.getMyRequests(),
          events: this.events.getEvents(),
          registrations: this.events.getMyRegistrations(),
          announcements: this.announcements.load(),
          notifications: this.notifications.load(),
          services: this.services.getServices(),
          progress: this.checklists.getAllProgress(),
          documents: this.checklists.getDocuments(),
          items: this.items.getItems({ studentId: student.id }),
        }).pipe(
          map((data) => {
            const checklist = computeProgress(
              data.documents,
              data.progress.flatMap((p) => p.checkedDocumentIds),
            );
            const monthlyActivity: MonthlyActivity[] = Array.from({ length: 6 }, (_, i) => {
              const start = new Date();
              start.setDate(1);
              start.setMonth(start.getMonth() - 5 + i);
              return {
                label: formatDate(start, 'dd/MM/yyyy', 'en-US'),
                requests: data.requests.filter((r) => this.sameMonth(r.createdAt, start)).length,
                registrations: data.registrations.filter((r) => this.sameMonth(r.createdAt, start))
                  .length,
                publications: data.items.filter((r) => this.sameMonth(r.createdAt, start)).length,
              };
            });
            return {
              student,
              requests: data.requests,
              events: data.events
                .filter((e) => Date.parse(e.startDate) >= Date.now())
                .sort((a, b) => Date.parse(a.startDate) - Date.parse(b.startDate)),
              activity: this.activity.merge(data.requests, data.registrations, data.items),
              stats: {
                requests: data.requests.filter((r) =>
                  ['Submitted', 'In review', 'Approved'].includes(r.status),
                ).length,
                registrations: data.registrations.length,
                announcements: data.announcements.filter((a) => !a.isRead).length,
                publications: data.items.filter((i) => i.status === 'active').length,
                services: data.services.length,
                notifications: data.notifications.filter((n) => !n.isRead).length,
                checklistPercent: checklist.percent,
              },
              requestStatuses: REQUEST_STATUSES.map((label) => ({
                label,
                value: data.requests.filter((r) => r.status === label).length,
              })),
              monthlyActivity,
              checklist: { done: checklist.done, total: checklist.total },
              notices: data.announcements
                .filter((a) => !a.isRead)
                .slice(0, 3)
                .map((a) => ({ title: a.title, route: '/announcements' })),
            };
          }),
        ),
      ),
    );
  }
  private sameMonth(value: string, date: Date): boolean {
    const d = new Date(value);
    return d.getFullYear() === date.getFullYear() && d.getMonth() === date.getMonth();
  }
}
