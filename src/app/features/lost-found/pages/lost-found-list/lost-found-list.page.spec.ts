import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { LostFoundListPage } from './lost-found-list.page';
import { LostFoundService } from '../../services/lost-found.service';
import { LostFoundItem } from '../../models/lost-found-item.model';

const item: LostFoundItem = {
  id: 'lf1',
  studentId: 's1',
  type: 'lost',
  title: 'Calculatrice',
  description: 'Casio fx-92 perdue.',
  category: 'electronics',
  location: 'Cafétéria',
  date: '2026-11-25T10:00:00Z',
  status: 'active',
  createdAt: '2026-11-25T10:05:00Z',
  updatedAt: '2026-11-25T10:05:00Z',
};

class MockLostFoundService {
  getItems = vi.fn().mockReturnValue(of([item]));
  getItem = vi.fn().mockReturnValue(of(item));
  create = vi.fn().mockReturnValue(of(item));
  update = vi.fn().mockReturnValue(of(item));
  delete = vi.fn().mockReturnValue(of(undefined));
  markAsRecovered = vi.fn().mockReturnValue(of(item));
}

describe('LostFoundListPage', () => {
  let fixture: ComponentFixture<LostFoundListPage>;
  let service: MockLostFoundService;

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [LostFoundListPage],
      providers: [provideRouter([]), { provide: LostFoundService, useClass: MockLostFoundService }],
    });
    fixture = TestBed.createComponent(LostFoundListPage);
    service = TestBed.inject(LostFoundService) as unknown as MockLostFoundService;
    fixture.detectChanges();
  });

  it('loads items on init and renders cards', () => {
    expect(service.getItems).toHaveBeenCalled();
    const compiled: HTMLElement = fixture.nativeElement;
    expect(compiled.textContent).toContain('Calculatrice');
    expect(compiled.querySelector('app-lost-found-card')).toBeTruthy();
  });

  it('shows loading state while fetching', () => {
    const comp = fixture.componentInstance;
    comp.loading.set(true);
    comp.items.set([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-loading-spinner')).toBeTruthy();
  });

  it('shows empty state when no items', () => {
    service.getItems.mockReturnValue(of([]));
    const comp = fixture.componentInstance;
    comp.items.set([]);
    comp.loading.set(false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-empty-state')).toBeTruthy();
  });

  it('shows error state on failure', () => {
    service.getItems.mockReturnValue(throwError(() => new Error('fail')));
    const comp = fixture.componentInstance;
    comp.error.set('Unable to load publications. Please try again later.');
    comp.loading.set(false);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Unable to load publications');
  });

  it('applies filters when filtersChange is emitted', () => {
    const comp = fixture.componentInstance;
    comp.onFiltersChange({ category: 'books' });
    expect(service.getItems).toHaveBeenCalledWith({ category: 'books' });
  });

  it('applies search when search is emitted', () => {
    const comp = fixture.componentInstance;
    comp.onSearch('calcul');
    expect(service.getItems).toHaveBeenCalledWith(expect.objectContaining({ search: 'calcul' }));
  });
});
