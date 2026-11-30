import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { DashboardService } from './dashboard.service';
import { CurrentUserService } from '../../../core/services/current-user.service';
import { RequestTrackingApi } from '../../../core/services/request-tracking-api';
import { EventService } from '../../../core/services/event.service';
import { AnnouncementService } from '../../../core/services/announcement.service';
import { NotificationService } from '../../../core/services/notification.service';
import { UniversityServiceApi } from '../../../core/services/university-service-api';
import { DocumentChecklistApi } from '../../../core/services/document-checklist-api';
import { LostFoundService } from '../../lost-found/services/lost-found.service';
describe('Integrated DashboardService', () => {
  it('aggregates canonical data from all real service contracts', () => {
    const now = new Date().toISOString();
    TestBed.configureTestingModule({
      providers: [
        { provide: CurrentUserService, useValue: { getCurrentStudent: () => of({ id: 's1' }) } },
        {
          provide: RequestTrackingApi,
          useValue: {
            getMyRequests: () =>
              of([
                { id: 1, subject: 'Request', status: 'In review', createdAt: now },
                { id: 2, subject: 'Done', status: 'Completed', createdAt: now },
              ]),
          },
        },
        {
          provide: EventService,
          useValue: {
            getEvents: () =>
              of([
                { id: 1, startDate: '2999-01-01' },
                { id: 2, startDate: '2020-01-01' },
              ]),
            getMyRegistrations: () => of([{ id: 1, eventId: 1, createdAt: now }]),
          },
        },
        {
          provide: AnnouncementService,
          useValue: {
            load: () =>
              of([
                { title: 'News', isRead: false },
                { title: 'Read', isRead: true },
              ]),
          },
        },
        { provide: NotificationService, useValue: { load: () => of([{ isRead: false }]) } },
        {
          provide: UniversityServiceApi,
          useValue: { getServices: () => of([{ id: 1 }, { id: 2 }]) },
        },
        {
          provide: DocumentChecklistApi,
          useValue: {
            getAllProgress: () => of([{ procedureId: 1, checkedDocumentIds: [1] }]),
            getDocuments: () =>
              of([
                { id: 1, procedureId: 1, required: true },
                { id: 2, procedureId: 1, required: true },
                { id: 3, procedureId: 1, required: false },
              ]),
          },
        },
        {
          provide: LostFoundService,
          useValue: {
            getItems: () => of([{ id: 'lf1', status: 'active', title: 'Book', createdAt: now }]),
          },
        },
      ],
    });
    TestBed.inject(DashboardService)
      .load()
      .subscribe((d) => {
        expect(d.stats).toEqual({
          requests: 1,
          registrations: 1,
          announcements: 1,
          publications: 1,
          services: 2,
          notifications: 1,
          checklistPercent: 50,
        });
        expect(d.events.length).toBe(1);
        expect(d.monthlyActivity.at(-1)).toEqual(
          expect.objectContaining({ requests: 2, registrations: 1, publications: 1 }),
        );
        expect(d.requestStatuses.find((s) => s.label === 'Completed')?.value).toBe(1);
      });
  });
});
