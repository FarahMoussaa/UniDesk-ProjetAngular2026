import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StatusBadgeComponent } from './status-badge.component';

describe('StatusBadgeComponent', () => {
  let fixture: ComponentFixture<StatusBadgeComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(StatusBadgeComponent);
  });

  it('renders the status label', () => {
    fixture.componentInstance.status = 'recovered';
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Recovered');
  });

  const badgeEl = (): HTMLElement =>
    fixture.nativeElement.querySelector('.badge')!;

  it('maps recovered to the green variant class', () => {
    fixture.componentInstance.status = 'recovered';
    fixture.detectChanges();
    expect(badgeEl().classList).toContain('badge-recovered');
  });

  it('maps closed to the error variant class', () => {
    fixture.componentInstance.status = 'closed';
    fixture.detectChanges();
    expect(badgeEl().classList).toContain('badge-closed');
  });

  it('maps pending to the warning variant class', () => {
    fixture.componentInstance.status = 'pending';
    fixture.detectChanges();
    expect(badgeEl().classList).toContain('badge-pending');
  });
});