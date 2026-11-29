import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { AnnouncementService } from './integration-contracts.service';
describe('AnnouncementService contract', () => {
  it('computes unread count using reads belonging to the current student', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpTestingController);
    TestBed.inject(AnnouncementService)
      .getUnreadCount('s1')
      .subscribe((count) => expect(count).toBe(1));
    http.expectOne('http://localhost:3000/announcements').flush([{ id: 'a1' }, { id: 'a2' }]);
    const reads = http.expectOne((r) => r.url.endsWith('/notificationReads'));
    expect(reads.request.params.get('studentId')).toBe('s1');
    reads.flush([{ announcementId: 'a2', studentId: 's1' }]);
    http.verify();
  });
});
