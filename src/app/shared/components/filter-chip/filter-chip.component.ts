import { ChangeDetectionStrategy, Component, input } from '@angular/core';
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'button[appFilterChip]',
  template: '<ng-content/>',
  host: {
    class: 'filter-chip',
    type: 'button',
    '[attr.aria-pressed]': 'selected()',
    '[class.selected]': 'selected()',
  },
  styles: [
    `
      @layer components {
        :host {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          min-height: 36px;
          padding: 8px 14px;
          border: 1px solid var(--color-border);
          border-radius: 999px;
          background: var(--color-surface);
          color: var(--color-secondary);
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition:
            background 0.15s,
            color 0.15s;
        }
        :host(:hover) {
          border-color: var(--color-primary);
          color: var(--color-primary);
        }
        :host(.selected) {
          background: var(--color-primary);
          border-color: var(--color-primary);
          color: white;
        }
        :host(:focus-visible) {
          outline: 2px solid var(--color-primary);
          outline-offset: 3px;
        }
      }
    `,
  ],
})
export class FilterChipComponent {
  readonly selected = input(false);
}
