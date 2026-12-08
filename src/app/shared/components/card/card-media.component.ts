import { ChangeDetectionStrategy, Component, input, linkedSignal } from '@angular/core';
import { IconComponent } from '../icon.component';
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-card-media',
  imports: [IconComponent],
  template: `<div class="media" [style.aspect-ratio]="ratio()">
    @if (src() && !failed()) {
      <img [src]="src()" [alt]="alt()" loading="lazy" (error)="failed.set(true)" />
    } @else {
      <div class="image-fallback"><app-icon [name]="fallbackIcon()" [size]="40" /></div>
    }
  </div>`,
  styles: [
    `
      @layer components {
        :host {
          display: block;
          width: 100%;
        }
        .media {
          width: 100%;
          overflow: hidden;
          background: var(--color-background);
          display: grid;
          place-items: center;
        }
        .media img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .image-fallback {
          color: var(--color-secondary);
          padding: 24px;
        }
      }
    `,
  ],
})
export class CardMediaComponent {
  readonly src = input<string | null | undefined>(null);
  readonly alt = input('');
  readonly ratio = input('16 / 10');
  readonly fallbackIcon = input('Image');
  readonly failed = linkedSignal({ source: this.src, computation: () => false });
}
