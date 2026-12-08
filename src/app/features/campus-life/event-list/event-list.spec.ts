import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Subject, of, throwError } from 'rxjs';
import { EventList } from './event-list';
import { EventService } from '../../../core/services/event.service';
import { ToastService } from '../../../core/services/toast.service';
import { CampusEvent } from '../../../core/models/event.model';

describe('Event list request lifecycle', () => {
  const event: CampusEvent = {
    id: 1,
    title: 'Workshop',
    description: 'A campus workshop',
    category: 'Workshop',
    startDate: '2099-01-01T10:00:00',
    endDate: '2099-01-01T12:00:00',
    location: 'Library',
    organizer: 'Student club',
    capacity: 20,
    registeredCount: 0,
    isFavorite: false,
    tags: [],
  };
  function setup() {
    const requests: Subject<CampusEvent[]>[] = [];
    const service = {
      getEvents: vi.fn(() => {
        const request = new Subject<CampusEvent[]>();
        requests.push(request);
        return request;
      }),
      toggleFavorite: vi.fn(() => of({ ...event, isFavorite: true })),
    };
    const toast = { error: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: EventService, useValue: service },
        { provide: ToastService, useValue: toast },
      ],
    });
    const fixture = TestBed.createComponent(EventList);
    fixture.componentInstance.ngOnInit();
    return { fixture, component: fixture.componentInstance, requests, service, toast };
  }
  it('cancels stale searches and only displays the latest response', () => {
    const { component, requests } = setup();
    component.onSearch('latest');
    expect(requests[0].observed).toBe(false);
    requests[1].next([{ ...event, title: 'Latest workshop' }]);
    requests[0].next([event]);
    expect(component.events()[0].title).toBe('Latest workshop');
    expect(component.loading()).toBe(false);
  });
  it('cancels an active request when the page is destroyed', () => {
    const { fixture, requests } = setup();
    expect(requests[0].observed).toBe(true);
    fixture.destroy();
    expect(requests[0].observed).toBe(false);
  });
  it('can retry after a failed request and clears the search on reset', () => {
    const { component, requests, service } = setup();
    requests[0].error(new Error('Offline'));
    expect(component.error()).toContain('Unable to load events');
    component.onSearch('workshop');
    requests[1].next([event]);
    expect(component.error()).toBeNull();
    component.resetFilters();
    expect(component.search()).toBe('');
    expect(service.getEvents).toHaveBeenLastCalledWith({ search: '', category: '' });
  });
  it('reports a failed favorite action without altering the visible event', () => {
    const { component, requests, service, toast } = setup();
    requests[0].next([event]);
    service.toggleFavorite.mockReturnValue(throwError(() => new Error('Offline')));
    component.onFavoriteToggle(event);
    expect(toast.error).toHaveBeenCalledOnce();
    expect(component.events()).toEqual([event]);
  });
});
