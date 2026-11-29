import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { By } from '@angular/platform-browser';
import { LostFoundCardComponent } from './lost-found-card.component';
import { HighlightRecentDirective } from '../../../../shared/directives/highlight-recent.directive';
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

describe('LostFoundCardComponent', () => {
  let fixture: ComponentFixture<LostFoundCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LostFoundCardComponent, RouterTestingModule],
    });
    fixture = TestBed.createComponent(LostFoundCardComponent);
    fixture.componentInstance.item = item;
    fixture.detectChanges();
  });

  it('renders item title, category, location and type', () => {
    const compiled: HTMLElement = fixture.nativeElement;
    expect(compiled.textContent).toContain('Calculatrice');
    expect(compiled.textContent).toContain('electronics');
    expect(compiled.textContent).toContain('Cafétéria');
    expect(compiled.textContent).toContain('Lost');
  });

  it('renders the status badge', () => {
    const badge = fixture.nativeElement.querySelector('app-status-badge');
    expect(badge).toBeTruthy();
  });

  it('renders a fallback image when no imageUrl is set', () => {
    const img = fixture.nativeElement.querySelector('img');
    expect(img).toBeNull();
    const fallback = fixture.nativeElement.querySelector('.image-fallback');
    expect(fallback).toBeTruthy();
  });

  it('emits view with the item id on click', () => {
    let emittedId: string | null = null;
    fixture.componentInstance.view.subscribe((id) => (emittedId = id));
    const card: HTMLElement = fixture.nativeElement.querySelector('.title-link');
    card.click();
    expect(emittedId).toBe('lf1');
  });

  it('applies highlight-recent class for recent items', () => {
    const directiveEl = fixture.debugElement.query(By.directive(HighlightRecentDirective));
    const directive = directiveEl!.injector.get(HighlightRecentDirective);
    directive.appHighlightRecent = new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString();
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement.querySelector('article')!;
    expect(el.classList).toContain('highlight-recent');
  });
  it('emits management actions without opening item details', () => {
    const c = fixture.componentInstance;
    fixture.componentRef.setInput('manageable', true);
    fixture.detectChanges();
    const view = vi.spyOn(c.view, 'emit');
    const edit = vi.spyOn(c.edit, 'emit');
    const recover = vi.spyOn(c.recover, 'emit');
    const remove = vi.spyOn(c.remove, 'emit');
    const buttons = fixture.nativeElement.querySelectorAll('.card-actions button');
    buttons[0].click();
    buttons[1].click();
    buttons[2].click();
    expect(edit).toHaveBeenCalledWith(item.id);
    expect(recover).toHaveBeenCalledWith(item);
    expect(remove).toHaveBeenCalledWith(item);
    expect(view).not.toHaveBeenCalled();
  });
  it('disables management buttons during a request and hides recovery for resolved items', () => {
    const c = fixture.componentInstance;
    fixture.componentRef.setInput('manageable', true);
    fixture.componentRef.setInput('busy', true);
    fixture.detectChanges();
    expect(
      [...fixture.nativeElement.querySelectorAll('.card-actions button')].every(
        (b: unknown) => (b as HTMLButtonElement).disabled,
      ),
    ).toBe(true);
    fixture.componentRef.setInput('item', { ...item, status: 'recovered' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.recover')).toBeNull();
  });
  it('offers returned wording for found items and hides management on public cards', () => {
    expect(fixture.nativeElement.querySelector('.delete')).toBeNull();
    fixture.componentRef.setInput('manageable', true);
    fixture.componentRef.setInput('item', { ...item, type: 'found' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.recover').textContent).toContain('Mark returned');
  });
});
