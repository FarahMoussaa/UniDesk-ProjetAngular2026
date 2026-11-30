import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { RequestTrackingApi } from './request-tracking-api';
import { EventService } from './event.service';
import { NotificationService } from './notification.service';
import { CurrentUserService } from './current-user.service';
import { DocumentChecklistApi } from './document-checklist-api';
import { NewRequestPayload } from '../models/request.model';
import { CampusEvent } from '../models/event.model';
import { RegistrationFormValue } from '../models/registration.model';
describe('Integrated API contracts', () => {
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  it('filters requests by the same connected student and attaches ownership on create', () => {
    const service = TestBed.inject(RequestTrackingApi);
    service.getMyRequests().subscribe();
    const get = http.expectOne((r) => r.url.endsWith('/requests'));
    expect(get.request.params.get('studentId')).toBe('s1');
    get.flush([]);
    service.createRequest({ subject: 'Enrollment certificate' } as NewRequestPayload).subscribe();
    const post = http.expectOne('http://localhost:3000/requests');
    expect(post.request.body.studentId).toBe('s1');
    post.flush({ id: 12, subject: 'Enrollment certificate', studentId: 's1' });
  });
  it('registers the shared student, updates event capacity and produces a working notification link', () => {
    const service = TestBed.inject(EventService);
    const event = { id: 1, title: 'Hackathon', registeredCount: 4 } as CampusEvent;
    service
      .register(event, { fullName: 'Amine', email: 'AMINE@ETU.UNIV.TN' } as RegistrationFormValue)
      .subscribe();
    const post = http.expectOne('http://localhost:3000/registrations');
    expect(post.request.body.userId).toBe('s1');
    expect(post.request.body.email).toBe('amine@etu.univ.tn');
    post.flush({ ...post.request.body, id: 4 });
    const patch = http.expectOne('http://localhost:3000/events/1');
    expect(patch.request.body.registeredCount).toBe(5);
    patch.flush({ ...event, registeredCount: 5 });
    const notice = http.expectOne('http://localhost:3000/notifications');
    expect(notice.request.body.link).toBe('/campus-life/events/1');
    notice.flush({ ...notice.request.body, id: 7 });
    expect(service.isRegistered(1)).toBe(true);
    expect(TestBed.inject(NotificationService).unreadCount()).toBe(1);
  });
  it('loads registrations from the canonical collection and expands event relations', () => {
    TestBed.inject(EventService).getMyRegistrations().subscribe();
    const req = http.expectOne((r) => r.url.endsWith('/registrations'));
    expect(req.request.params.get('userId')).toBe('s1');
    expect(req.request.params.get('_expand')).toBe('event');
    req.flush([]);
  });
  it('updates the shared profile signal when the profile is saved', () => {
    const users = TestBed.inject(CurrentUserService);
    users.updateStudent({ firstName: 'Updated' }).subscribe();
    http.expectOne('http://localhost:3000/students/s1').flush({ id: 's1', firstName: 'Updated' });
    expect(users.student()?.firstName).toBe('Updated');
  });
  it('creates a missing checklist progress entry after a 404', () => {
    TestBed.inject(DocumentChecklistApi).saveProgress(1, [1]).subscribe();
    const update = http.expectOne('http://localhost:3000/documentProgress/s1-1');
    expect(update.request.method).toBe('PUT');
    update.flush({}, { status: 404, statusText: 'Not found' });
    const create = http.expectOne('http://localhost:3000/documentProgress');
    expect(create.request.method).toBe('POST');
    create.flush({ id: 's1-1', studentId: 's1', procedureId: 1, checkedDocumentIds: [1] });
  });
});
