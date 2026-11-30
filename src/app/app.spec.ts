import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { App } from './app';
import { routes } from './app.routes';
describe('Integrated application shell', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }),
  );
  it('uses one Farah sidebar and one Islem topbar for the routed content', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http
      .expectOne('http://localhost:3000/students/s1')
      .flush({ id: 's1', firstName: 'Amine', lastName: 'Student' });
    http.expectOne((r) => r.url.includes('/notifications')).flush([]);
    http.expectOne((r) => r.url.endsWith('/registrations')).flush([]);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('app-sidebar').length).toBe(1);
    expect(el.querySelectorAll('app-topbar').length).toBe(1);
    expect(el.querySelector('router-outlet')).toBeTruthy();
    expect(el.textContent).toContain('Amine');
    http.verify();
  });
});
