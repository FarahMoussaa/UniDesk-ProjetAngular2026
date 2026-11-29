import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { DashboardService } from './dashboard.service';
import { CurrentUserService } from '../../../core/services/current-user.service';
import {
  RequestService,
  EventService,
  AnnouncementService,
} from '../../../core/services/integration-contracts.service';
import { LostFoundService } from '../../lost-found/services/lost-found.service';
describe('DashboardService', () => {
  it('aggregates student statistics through shared service contracts', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: CurrentUserService, useValue: { getCurrentStudent: () => of({ id: 's1' }) } },
        {
          provide: RequestService,
          useValue: {
            getMyRequests: () =>
              of([
                { id: 'r1', title: 'Request', status: 'pending', submittedAt: '2026-01-01' },
                { id: 'r2', title: 'Completed', status: 'completed', submittedAt: '2026-01-02' },
              ]),
          },
        },
        {
          provide: EventService,
          useValue: {
            getUpcomingEvents: () => of([]),
            getMyRegistrations: () => of([{ id: 'reg1' }]),
          },
        },
        { provide: AnnouncementService, useValue: { getUnreadCount: () => of(3) } },
        {
          provide: LostFoundService,
          useValue: {
            getItems: () =>
              of([
                { id: 'lf1', status: 'active', title: 'Book', createdAt: '2026-01-03' },
                { id: 'lf2', status: 'closed', title: 'Keys', createdAt: '2026-01-01' },
              ]),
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
          announcements: 3,
          publications: 1,
        });
        expect(d.activity[0].id).toBe('publication-lf1');
      });
  });
});
