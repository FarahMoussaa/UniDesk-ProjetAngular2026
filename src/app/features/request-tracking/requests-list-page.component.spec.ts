import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { RequestsListPageComponent } from './requests-list-page.component';
import { RequestTrackingApi } from '../../core/services/request-tracking-api';
import { AdministrativeRequest } from '../../core/models/request.model';
describe('Requests list pagination', () => {
  it('paginates filtered results and resets after searching or changing status', () => {
    const rows = Array.from(
      { length: 14 },
      (_, i) =>
        ({
          id: i + 1,
          reference: 'REQ-' + (i + 1),
          subject: 'Subject ' + (i + 1),
          procedureTitle: 'Enrollment certificate',
          createdAt: '2026-12-06',
          status: i % 2 ? 'Completed' : 'Submitted',
        }) as AdministrativeRequest,
    );
    TestBed.configureTestingModule({
      imports: [RequestsListPageComponent],
      providers: [
        provideRouter([]),
        {
          provide: RequestTrackingApi,
          useValue: {
            requests: signal(rows),
            loading: signal(false),
            error: signal(false),
            loadRequests: vi.fn(),
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(RequestsListPageComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(6);
    expect(fixture.nativeElement.textContent).toContain('06/12/2026');
    (fixture.nativeElement.querySelector('[aria-label="Next page"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Page 2 of 3');
    const search = fixture.nativeElement.querySelector('#request-search') as HTMLInputElement;
    search.value = 'Subject 14';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('Page 1 of 1');
    search.value = '';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('[aria-label="Next page"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    const completed = Array.from(
      fixture.nativeElement.querySelectorAll('[aria-label="Filter by status"] button'),
    ) as HTMLButtonElement[];
    completed.find((b) => b.textContent?.trim().startsWith('Completed'))!.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Page 1 of 2');
  });
});
