import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { MyPublicationsPage } from './my-publications.page';
import { CurrentUserService } from '../../../../core/services/current-user.service';
import { LostFoundService } from '../../services/lost-found.service';
import { LostFoundItem } from '../../models/lost-found-item.model';
describe('MyPublicationsPage', () => {
  const item = { id: 'lf1', studentId: 's1', type: 'lost', status: 'active' } as LostFoundItem;
  const service = {
    getItems: vi.fn(() => of([item])),
    delete: vi.fn(() => of(undefined)),
    markAsRecovered: vi.fn(() => of(item)),
  };
  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      imports: [MyPublicationsPage],
      providers: [
        provideRouter([]),
        { provide: CurrentUserService, useValue: { getCurrentStudent: () => of({ id: 's1' }) } },
        { provide: LostFoundService, useValue: service },
      ],
    });
  });
  it('loads only current student publications', () => {
    const c = TestBed.createComponent(MyPublicationsPage).componentInstance;
    c.ngOnInit();
    expect(service.getItems).toHaveBeenCalledWith({ studentId: 's1', sort: 'date-desc' });
  });
  it('requires a selected publication before deletion', () => {
    const c = TestBed.createComponent(MyPublicationsPage).componentInstance;
    c.remove();
    expect(service.delete).not.toHaveBeenCalled();
    c.pending.set(item);
    c.remove();
    expect(service.delete).toHaveBeenCalledWith('lf1');
    expect(c.pending()).toBeNull();
  });
  it('marks a publication recovered and reloads', () => {
    const c = TestBed.createComponent(MyPublicationsPage).componentInstance;
    c.recover(item);
    expect(service.markAsRecovered).toHaveBeenCalledWith('lf1');
    expect(c.busy()).toBe(false);
  });
});
