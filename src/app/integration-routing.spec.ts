import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { App } from './app';
import { Router } from '@angular/router';
import { FormModalService } from './core/services/form-modal.service';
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
      imports: [App],
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const router = TestBed.inject(Router);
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
      const navigation = router.navigateByUrl(path).then(
        () => {
          done = true;
        },
        (error) => {
          failure = error;
          done = true;
        },
      );
      for (let i = 0; i < 100; i++) {
        await new Promise((resolve) => setTimeout(resolve, 10));
        const pending = http.match(() => true);
        pending.forEach(flush);
        fixture.detectChanges();
        if (done && pending.length === 0 && i >= 40) break;
      }
      await navigation;
      if (failure) throw failure;
      http.match(() => true).forEach(flush);
      fixture.detectChanges();
      expect(
        (fixture.nativeElement as HTMLElement)?.textContent?.trim().length,
        path,
      ).toBeGreaterThan(0);
      expect((fixture.nativeElement as HTMLElement)?.textContent, path).not.toContain(
        'Page not found',
      );
      if (
        [
          '/requests/new',
          '/lost-found/new',
          '/lost-found/lf1/edit',
          '/campus-life/events/1/register',
        ].includes(path)
      ) {
        expect(fixture.nativeElement.querySelector('dialog[open]'), path).toBeTruthy();
        expect(router.url, path).toContain('modal:');
      }
      if (['/services', '/campus-life/events', '/lost-found'].includes(path))
        expect(fixture.nativeElement.querySelector('article[appCard]'), path).toBeTruthy();
      if (path === '/profile') {
        const el = fixture.nativeElement as HTMLElement;
        expect(el.textContent).not.toContain('View my publications');
        expect(el.querySelector('app-profile-edit-form')).toBeNull();
        const edit = Array.from(el.querySelectorAll('button')).find(
          (b) => b.textContent?.trim() === 'Edit profile',
        );
        edit!.click();
        fixture.detectChanges();
        expect(el.querySelector('dialog[open] app-profile-edit-form')).toBeTruthy();
        (el.querySelector('dialog [aria-label="Close dialog"]') as HTMLButtonElement).click();
        fixture.detectChanges();
        expect(el.querySelector('dialog')).toBeNull();
      }
      if (path === '/dashboard') {
        const el = fixture.nativeElement as HTMLElement;
        expect(el.querySelector('app-recent-activity-list')).toBeNull();
        expect(el.textContent).not.toContain('Announcements to catch up on');
        const sections = Array.from(el.querySelectorAll('app-quick-actions,app-statistics-card'));
        expect(sections[0]?.tagName.toLowerCase()).toBe('app-quick-actions');
        TestBed.inject(FormModalService).open('/lost-found/new');
        for (let i = 0; i < 30; i++) {
          await new Promise((resolve) => setTimeout(resolve, 0));
          http.match(() => true).forEach(flush);
          fixture.detectChanges();
        }
        expect(el.querySelector('app-dashboard')).toBeTruthy();
        expect(el.querySelector('dialog[open]')).toBeTruthy();
        TestBed.inject(FormModalService).close();
        for (let i = 0; i < 10; i++) {
          await new Promise((resolve) => setTimeout(resolve, 0));
          http.match(() => true).forEach(flush);
          fixture.detectChanges();
        }
        expect(el.querySelector('dialog')).toBeNull();
        expect(router.url).toBe('/dashboard');
      }
    }
    http.verify();
  }, 30000);
});
