import { TestBed } from '@angular/core/testing';
import { ModalDialogComponent } from './modal-dialog.component';
describe('ModalDialogComponent', () => {
  it('opens an accessible dialog, locks scrolling and restores focus on destroy', () => {
    const opener = document.createElement('button');
    document.body.append(opener);
    opener.focus();
    const before = document.body.style.overflow;
    const fixture = TestBed.createComponent(ModalDialogComponent);
    fixture.componentRef.setInput('title', 'New publication');
    fixture.detectChanges();
    const dialog = fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
    expect(dialog.open).toBe(true);
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(document.body.style.overflow).toBe('hidden');
    fixture.destroy();
    expect(document.body.style.overflow).toBe(before);
    expect(document.activeElement).toBe(opener);
    opener.remove();
  });
  it('handles close and Escape, and prevents closing during a save', () => {
    const fixture = TestBed.createComponent(ModalDialogComponent);
    fixture.componentRef.setInput('title', 'Edit profile');
    fixture.detectChanges();
    const emit = vi.spyOn(fixture.componentInstance.closed, 'emit');
    const dialog = fixture.nativeElement.querySelector('dialog');
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
    expect(emit).toHaveBeenCalledTimes(1);
    fixture.componentRef.setInput('busy', true);
    fixture.detectChanges();
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
    expect(emit).toHaveBeenCalledTimes(1);
  });
});
