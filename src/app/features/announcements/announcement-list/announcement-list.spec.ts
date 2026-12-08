import { TestBed } from '@angular/core/testing';
import { signal, computed } from '@angular/core';
import { of } from 'rxjs';
import { AnnouncementList } from './announcement-list';
import { AnnouncementService } from '../../../core/services/announcement.service';
import { Announcement } from '../../../core/models/announcement.model';
describe('Announcements pagination', () => {
  it('paginates announcements and resets when filters change', async () => {
    const rows = signal(
      Array.from(
        { length: 12 },
        (_, i) =>
          ({
            id: i + 1,
            title: 'Announcement ' + (i + 1),
            summary: 'University news',
            content: 'Campus information',
            category: i % 2 ? 'Academic' : 'General',
            priority: 'medium',
            publishedAt: '2026-12-06',
            author: 'University',
            isRead: i % 2 === 0,
            isPinned: false,
          }) as Announcement,
      ),
    );
    TestBed.configureTestingModule({
      imports: [AnnouncementList],
      providers: [
        {
          provide: AnnouncementService,
          useValue: {
            announcements: rows,
            unreadCount: computed(() => rows().filter((a) => !a.isRead).length),
            load: () => of(rows()),
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(AnnouncementList);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('app-announcement-card').length).toBe(5);
    (fixture.nativeElement.querySelector('[aria-label="Next page"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Page 2 of 3');
    const category = fixture.nativeElement.querySelector(
      '[aria-label="Category"]',
    ) as HTMLSelectElement;
    category.value = 'Academic';
    category.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Page 1 of 2');
    expect(fixture.nativeElement.querySelectorAll('app-announcement-card').length).toBe(5);
  });
});
