import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ItemFiltersComponent } from './item-filters.component';
import { LostFoundFilters } from '../../models/lost-found-item.model';

describe('ItemFiltersComponent', () => {
  let fixture: ComponentFixture<ItemFiltersComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ItemFiltersComponent, FormsModule],
    });
    fixture = TestBed.createComponent(ItemFiltersComponent);
    fixture.detectChanges();
  });

  it('emits the current filters on change', () => {
    let captured: LostFoundFilters | null = null;
    fixture.componentInstance.filtersChange.subscribe((f) => (captured = f));

    fixture.componentInstance.filters = { category: 'electronics', status: 'active' };
    fixture.componentInstance.emitChange();
    fixture.detectChanges();

    expect(captured).toEqual({ category: 'electronics', status: 'active' });
  });

  it('clears the date range', () => {
    fixture.componentInstance.filters = {
      dateFrom: '2026-11-01',
      dateTo: '2026-11-30',
    } as LostFoundFilters;
    fixture.componentInstance.clearDateRange();
    fixture.detectChanges();

    expect(fixture.componentInstance.filters.dateFrom).toBeUndefined();
    expect(fixture.componentInstance.filters.dateTo).toBeUndefined();
  });

  it('clears a single date field', () => {
    fixture.componentInstance.filters = {
      dateFrom: '2026-11-01',
      dateTo: '2026-11-30',
    } as LostFoundFilters;
    fixture.componentInstance.clearDate('dateFrom');
    fixture.detectChanges();

    expect(fixture.componentInstance.filters.dateFrom).toBeUndefined();
    expect(fixture.componentInstance.filters.dateTo).toBe('2026-11-30');
  });

  it('exposes categories, types and statuses lists', () => {
    expect(fixture.componentInstance.categories.length).toBe(6);
    expect(fixture.componentInstance.types.length).toBe(2);
    expect(fixture.componentInstance.statuses.length).toBe(3);
  });
  it('emits search and location changes from the rendered inputs', async () => {
    await fixture.whenStable();
    const emit = vi.spyOn(fixture.componentInstance.filtersChange, 'emit');
    for (const [name, value] of [
      ['search', 'calculatrice'],
      ['location', 'Library'],
    ]) {
      const input = fixture.nativeElement.querySelector(
        `input[name="${name}"]`,
      ) as HTMLInputElement;
      input.value = value;
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      expect(emit).toHaveBeenLastCalledWith(expect.objectContaining({ [name]: value }));
    }
  });

  it('emits every select change and supports clearing a filter', async () => {
    await fixture.whenStable();
    const emit = vi.spyOn(fixture.componentInstance.filtersChange, 'emit');
    for (const [name, value] of [
      ['category', 'electronics'],
      ['type', 'lost'],
      ['status', 'active'],
      ['sort', 'date-desc'],
      ['category', ''],
    ]) {
      const select = fixture.nativeElement.querySelector(
        `select[name="${name}"]`,
      ) as HTMLSelectElement;
      select.value = value;
      select.dispatchEvent(new Event('change'));
      fixture.detectChanges();
      expect(emit).toHaveBeenLastCalledWith(
        expect.objectContaining({ [name]: value || undefined }),
      );
    }
  });

  it('does not mutate filters owned by the parent', () => {
    const original = Object.freeze({ search: 'book' });
    fixture.componentInstance.filters = original;
    fixture.componentInstance.updateFilter('search', 'keys');
    expect(original.search).toBe('book');
    expect(fixture.componentInstance.filters.search).toBe('keys');
  });
});
