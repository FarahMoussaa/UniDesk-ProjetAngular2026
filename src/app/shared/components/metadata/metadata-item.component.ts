import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IconComponent } from '../icon.component';
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-metadata-item',
  imports: [IconComponent],
  host: { class: 'metadata-item', '[attr.data-layout]': 'layout()' },
  template: `@if (icon()) {
      <app-icon [name]="icon()" [size]="16" />
    }
    <div class="min-w-0">
      @if (label()) {
        <span class="metadata-label">{{ label() }}</span>
      }
      @if (value() !== null) {
        <span class="metadata-value">{{ value() }}</span>
      }
      <ng-content />
    </div>`,
  styles: [
    `
      @layer components {
        :host {
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
          font-size: 13px;
          line-height: 1.6;
          color: var(--color-secondary);
        }
        .metadata-label {
          display: block;
          font-size: 12px;
          color: var(--color-secondary);
        }
        .metadata-value {
          overflow-wrap: anywhere;
        }
        :host([data-layout='stacked']) {
          align-items: flex-start;
        }
        :host([data-layout='stacked']) .metadata-value {
          color: var(--color-text);
        }
      }
    `,
  ],
})
export class MetadataItemComponent {
  readonly icon = input('');
  readonly label = input('');
  readonly value = input<string | number | null | undefined>(null);
  readonly layout = input<'inline' | 'stacked'>('inline');
}
