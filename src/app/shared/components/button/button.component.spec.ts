import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ButtonComponent } from './button.component';

@Component({
  imports: [ButtonComponent],
  template: `<form (submit)="submit($event)">
    <button appButton (click)="clicks = clicks + 1">Cancel</button
    ><button appButton type="submit">Save</button
    ><a appButton href="#destination" [loading]="busy()" (click)="clicks = clicks + 1">Navigate</a>
  </form>`,
})
class ButtonHost {
  busy = signal(true);
  clicks = 0;
  submissions = 0;
  submit(event: Event): void {
    event.preventDefault();
    this.submissions++;
  }
}
describe('Shared button behavior', () => {
  it('keeps secondary actions from submitting forms and preserves explicit submit buttons', () => {
    const fixture = TestBed.createComponent(ButtonHost);
    fixture.detectChanges();
    const buttons = fixture.nativeElement.querySelectorAll('button');
    buttons[0].click();
    expect(fixture.componentInstance.submissions).toBe(0);
    expect(buttons[1].type).toBe('submit');
    buttons[1].click();
    expect(fixture.componentInstance.submissions).toBe(1);
  });
  it('blocks navigation and handlers while a link is loading, then restores interaction', () => {
    const fixture = TestBed.createComponent(ButtonHost);
    fixture.detectChanges();
    const link: HTMLAnchorElement = fixture.nativeElement.querySelector('a');
    const click = new MouseEvent('click', { cancelable: true, bubbles: true });
    expect(link.dispatchEvent(click)).toBe(false);
    expect(fixture.componentInstance.clicks).toBe(0);
    expect(link.getAttribute('aria-busy')).toBe('true');
    fixture.componentInstance.busy.set(false);
    fixture.detectChanges();
    link.addEventListener('click', (event) => event.preventDefault());
    link.click();
    expect(fixture.componentInstance.clicks).toBe(1);
  });
});
