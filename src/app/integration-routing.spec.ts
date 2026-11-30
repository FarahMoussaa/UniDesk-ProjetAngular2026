import { provideLucideIcons, LucideFileText, LucideCalendarDays, LucideBell, LucideSearch } from '@lucide/angular';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController,
  TestRequest,
} from '@angular/common/http/testing';
import { routes } from './app.routes';
import seed from '../../db.json';

// Exercise real lazy routes, real services and the actual merged seed contracts.
describe('Integrated feature navigation', () => {
  it('renders every module and detail/form route against the unified data', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideLucideIcons(LucideFileText,LucideCalendarDays,LucideBell,LucideSearch),
        provideRouter(routes, withComponentInputBinding()),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    const harness = await RouterTestingHarness.create();
    const http = TestBed.inject(HttpTestingController);
    const db = seed as unknown as Record<string, Record<string, unknown>[]>;
    function flush(req: TestRequest): void {
      if (req.cancelled) return;
      const url = new URL(req.request.urlWithParams, 'http://localhost:3000');
      const [collection, id] = url.pathname.slice(1).split('/');
      let rows = [...(db[collection] ?? [])];
      for (const [key, value] of url.searchParams.entries()) {
        if (key.startsWith('_') || key === 'q') continue;
        if (key.endsWith('_gte')) rows = rows.filter((r) => String(r[key.slice(0, -4)]) >= value);
        else if (!key.includes('_')) rows = rows.filter((r) => String(r[key]) === value);
      }
      if (url.searchParams.get('_expand') === 'service')
        rows = rows.map((r) => ({
          ...r,
          service: db['services'].find((s) => s['id'] === r['serviceId']),
        }));
      if (url.searchParams.get('_expand') === 'event')
        rows = rows.map((r) => ({
          ...r,
          event: db['events'].find((e) => e['id'] === r['eventId']),
        }));
      if (id) {
        const row = rows.find((r) => String(r['id']) === id);
        if (!row) {
          req.flush({}, { status: 404, statusText: 'Not found' });
          return;
        }
        req.flush(row);
      } else req.flush(rows);
    }
    const paths = [
      '/services',
      '/services/1',
      '/checklist',
      '/checklist/1',
      '/requests',
      '/requests/new',
      '/requests/1',
      '/campus-life/events',
      '/campus-life/events/1',
      '/campus-life/events/1/register',
      '/campus-life/my-events',
      '/announcements',
      '/notifications',
      '/lost-found',
      '/lost-found/new',
      '/lost-found/mine',
      '/lost-found/lf1',
      '/lost-found/lf1/edit',
      '/profile',
      '/dashboard',
    ];
    for (const path of paths) {
      let done = false;
      let failure: unknown;
      const navigation = harness.navigateByUrl(path).then(
        () => {
          done = true;
        },
        (error) => {
          failure = error;
          done = true;
        },
      );
      for (let i = 0; i < 100; i++) {
        await new Promise((resolve) => setTimeout(resolve, 0));
        const pending = http.match(() => true);
        pending.forEach(flush);
        harness.detectChanges();
        if (done && pending.length === 0) break;
      }
      await navigation;
      if (failure) throw failure;
      http.match(() => true).forEach(flush);
      harness.detectChanges();
      expect(harness.routeNativeElement?.textContent?.trim().length, path).toBeGreaterThan(0);
      expect(harness.routeNativeElement?.textContent, path).not.toContain('Page not found');
    }
    http.verify();
  }, 30000);
});
