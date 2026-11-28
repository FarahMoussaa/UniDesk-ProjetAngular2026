import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmDialogComponent } from './confirm-dialog.component';

describe('ConfirmDialogComponent', () => {
  let fixture: ComponentFixture<ConfirmDialogComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfirmDialogComponent);
  });

  it('renders nothing when not visible', () => {
    fixture.componentInstance.visible = false;
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.overlay')).toBeNull();
  });

  it('renders the dialog when visible', () => {
    fixture.componentInstance.visible = true;
    fixture.componentInstance.title = 'Delete publication?';
    fixture.componentInstance.message = 'This action cannot be undone.';
    fixture.detectChanges();
    const overlay: HTMLElement = fixture.nativeElement.querySelector('.overlay')!;
    expect(overlay).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Delete publication?');
    expect(fixture.nativeElement.textContent).toContain(
      'This action cannot be undone.'
    );
  });

  it('emits confirmed on confirm button click', () => {
    let confirmed = false;
    fixture.componentInstance.visible = true;
    fixture.componentInstance.confirmed.subscribe(() => (confirmed = true));
    fixture.detectChanges();
    const btn: HTMLButtonElement = fixture.nativeElement.querySelector(
      '.btn-danger'
    )!;
    btn.click();
    expect(confirmed).toBe(true);
  });

  it('emits cancelled on cancel button click', () => {
    let cancelled = false;
    fixture.componentInstance.visible = true;
    fixture.componentInstance.cancelled.subscribe(() => (cancelled = true));
    fixture.detectChanges();
    const btn: HTMLButtonElement = fixture.nativeElement.querySelector(
      '.btn-secondary'
    )!;
    btn.click();
    expect(cancelled).toBe(true);
  });
});