import { TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { of } from 'rxjs';
import { PublicationFormPage } from './publication-form.page';
import { CurrentUserService } from '../../../../core/services/current-user.service';
import { LostFoundService } from '../../services/lost-found.service';
describe('PublicationFormPage', () => {
  const user = { id: 's1', firstName: 'Student' };
  let service: {
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    getItem: ReturnType<typeof vi.fn>;
  };
  function setup(id: string | null = null, owner = 's1') {
    service = {
      create: vi.fn().mockReturnValue(of({ id: 'new' })),
      update: vi.fn().mockReturnValue(of({ id })),
      getItem: vi.fn().mockReturnValue(
        of({
          studentId: owner,
          title: 'Lost book',
          description: 'A blue book lost on campus',
          location: 'Library',
          date: '2026-01-01',
          type: 'lost',
          category: 'books',
        }),
      ),
    };
    TestBed.configureTestingModule({
      imports: [PublicationFormPage],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap(id ? { id } : {}) } },
        },
        { provide: CurrentUserService, useValue: { getCurrentStudent: () => of(user) } },
        { provide: LostFoundService, useValue: service },
      ],
    });
    const c = TestBed.createComponent(PublicationFormPage).componentInstance;
    c.ngOnInit();
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    return c;
  }
  it('blocks invalid forms and creates a publication for the current student', () => {
    const c = setup();
    c.save();
    expect(service.create).not.toHaveBeenCalled();
    c.form.patchValue({
      title: 'Lost book',
      description: 'A blue book lost on campus',
      location: 'Library',
      date: '2026-01-01',
    });
    c.save();
    expect(service.create).toHaveBeenCalledWith(
      expect.objectContaining({ studentId: 's1', title: 'Lost book' }),
    );
  });
  it('loads and patches an owned publication', () => {
    const c = setup('lf1');
    expect(c.form.controls.title.value).toBe('Lost book');
    c.save();
    expect(service.update).toHaveBeenCalledWith(
      'lf1',
      expect.objectContaining({ studentId: 's1' }),
    );
  });
  it('blocks editing another student publication', () => {
    const c = setup('lf2', 's2');
    c.form.patchValue({
      title: 'Lost book',
      description: 'A blue book lost on campus',
      location: 'Library',
      date: '2026-01-01',
    });
    c.save();
    expect(c.error()).toContain('only edit your own');
    expect(service.update).not.toHaveBeenCalled();
  });
});
