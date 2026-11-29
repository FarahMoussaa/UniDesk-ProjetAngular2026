import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { ActivatedRoute } from '@angular/router';
import { ItemDetailPage } from './item-detail.page';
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
  getItem = vi.fn().mockReturnValue(of(item));
}

describe('ItemDetailPage', () => {
  let fixture: ComponentFixture<ItemDetailPage>;
  let service: MockLostFoundService;

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [ItemDetailPage],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => 'lf1' } } },
        },
        { provide: LostFoundService, useClass: MockLostFoundService },
      ],
    });
    fixture = TestBed.createComponent(ItemDetailPage);
    service = TestBed.inject(LostFoundService) as unknown as MockLostFoundService;
    fixture.detectChanges();
  });

  it('loads the item by route id and renders its details', () => {
    expect(service.getItem).toHaveBeenCalledWith('lf1');
    const compiled: HTMLElement = fixture.nativeElement;
    expect(compiled.textContent).toContain('Calculatrice');
    expect(compiled.textContent).toContain('Casio fx-92 perdue.');
    expect(compiled.textContent).toContain('Cafétéria');
    expect(compiled.querySelector('app-status-badge')).toBeTruthy();
  });

  it('shows loading state while fetching', () => {
    const comp = fixture.componentInstance;
    comp.loading.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-loading-spinner')).toBeTruthy();
  });

  it('shows error state on failure', () => {
    service.getItem.mockReturnValue(throwError(() => new Error('fail')));
    const comp = fixture.componentInstance;
    comp.error.set('Unable to load this publication.');
    comp.loading.set(false);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Unable to load this publication');
  });

  it('renders a fallback image when no imageUrl is set', () => {
    const img = fixture.nativeElement.querySelector('img');
    expect(img).toBeNull();
    const fallback = fixture.nativeElement.querySelector('.image-fallback');
    expect(fallback).toBeTruthy();
  });
});
