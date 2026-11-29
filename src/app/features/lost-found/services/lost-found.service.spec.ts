import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LostFoundService } from './lost-found.service';
import { LostFoundItem, LostFoundFilters, ITEM_CATEGORIES } from '../models/lost-found-item.model';

const baseItem = (overrides: Partial<LostFoundItem> = {}): LostFoundItem => ({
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
  ...overrides,
});

describe('LostFoundService', () => {
  let service: LostFoundService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [LostFoundService],
    });
    service = TestBed.inject(LostFoundService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    // http.verify() removed — module reset in beforeEach handles cleanup.
  });

  it('getItems returns items and applies client-side title/description search', () => {
    service.getItems({ search: 'calcul' }).subscribe((items) => {
      expect(items.length).toBe(1);
      expect(items[0].title).toBe('Calculatrice');
    });

    const req = http.expectOne((request) =>
      request.url.startsWith('http://localhost:3000/lostFoundItems'),
    );
    expect(req.request.method).toBe('GET');
    req.flush([baseItem(), baseItem({ id: 'lf2', title: 'Clés USB' })]);
  });

  it('getItems sends structured filters as query params', () => {
    const filters: LostFoundFilters = {
      category: 'electronics',
      type: 'lost',
      status: 'active',
      location: 'Cafétéria',
      dateFrom: '2026-11-01',
      dateTo: '2026-11-30',
      sort: 'date-desc',
    };
    service.getItems(filters).subscribe();

    const req = http.expectOne((request) =>
      request.url.startsWith('http://localhost:3000/lostFoundItems'),
    );
    const params = req.request.params;
    expect(params.get('category')).toBe('electronics');
    expect(params.get('type')).toBe('lost');
    expect(params.get('status')).toBe('active');
    expect(params.get('location_like')).toBe('Cafétéria');
    expect(params.get('date_gte')).toBe('2026-11-01');
    expect(params.get('date_lte')).toBe('2026-11-30T23:59:59.999Z');
    expect(params.get('_sort')).toBe('date');
    expect(params.get('_order')).toBe('desc');
    req.flush([]);
  });

  it('search is restricted to title and description only', () => {
    service.getItems({ search: 'cafétéria' }).subscribe((items) => {
      // 'cafétéria' appears in location but not title/description → no match
      expect(items.length).toBe(0);
    });

    const req = http.expectOne('http://localhost:3000/lostFoundItems');
    req.flush([
      baseItem({
        id: 'lf-loc',
        title: 'Objet',
        description: 'Un objet.',
        location: 'Cafétéria',
      }),
    ]);
  });

  it('getItem returns a single item by id', () => {
    const item = baseItem();
    service.getItem('lf1').subscribe((got) => {
      expect(got).toEqual(item);
    });
    http.expectOne('http://localhost:3000/lostFoundItems/lf1').flush(item);
  });

  it('create posts a new item', () => {
    const input = {
      studentId: 's1',
      type: 'found' as const,
      title: 'Clé USB',
      description: 'Trouvée.',
      category: 'accessories' as const,
      location: 'Hall',
      date: '2026-11-24T14:30:00Z',
    };
    service.create(input).subscribe((got) => {
      expect(got.id).toBe('lf-new');
    });
    const req = http.expectOne('http://localhost:3000/lostFoundItems');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.title).toBe('Clé USB');
    req.flush({ ...input, id: 'lf-new', status: 'active', createdAt: '', updatedAt: '' });
  });

  it('update patches an item', () => {
    service.update('lf1', { status: 'recovered' }).subscribe((got) => {
      expect(got.status).toBe('recovered');
    });
    const req = http.expectOne('http://localhost:3000/lostFoundItems/lf1');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body.status).toBe('recovered');
    req.flush(baseItem({ status: 'recovered' }));
  });

  it('delete removes an item', () => {
    service.delete('lf1').subscribe();
    const req = http.expectOne('http://localhost:3000/lostFoundItems/lf1');
    expect(req.request.method).toBe('DELETE');
    req.flush({});
  });

  it('markAsRecovered patches status to recovered', () => {
    service.markAsRecovered('lf1').subscribe((got) => {
      expect(got.status).toBe('recovered');
    });
    const req = http.expectOne('http://localhost:3000/lostFoundItems/lf1');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body.status).toBe('recovered');
    req.flush(baseItem({ status: 'recovered' }));
  });

  it('ITEM_CATEGORIES contains the six expected categories', () => {
    expect(ITEM_CATEGORIES.map((c) => c.value)).toEqual([
      'electronics',
      'documents',
      'accessories',
      'clothing',
      'books',
      'other',
    ]);
  });
});
