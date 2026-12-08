import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icon.component';
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-favorite-button',
  imports: [ButtonComponent, IconComponent],
  host: { class: 'inline-flex' },
  template: `<button
    appButton
    variant="secondary"
    size="icon"
    [disabled]="disabled()"
    [attr.aria-pressed]="active()"
    [attr.aria-label]="active() ? 'Remove from favorites' : 'Add to favorites'"
    (click)="toggle($event)"
  >
    <app-icon [name]="icon()" [size]="18" [filled]="active()" />
  </button>`,
})
export class FavoriteButtonComponent {
  readonly active = input(false);
  readonly disabled = input(false);
  readonly icon = input<'Star' | 'Heart'>('Star');
  readonly toggled = output<MouseEvent>();
  toggle(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.toggled.emit(event);
  }
}
