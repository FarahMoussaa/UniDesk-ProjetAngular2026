import { ChangeDetectionStrategy, Component, input } from '@angular/core';
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'footer[appCardActions],div[appCardActions]',
  template: '<ng-content/>',
  host: { class: 'card-actions', '[attr.data-align]': 'align()' },
  styles: [
    `
      @layer components {
        :host {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
          padding: 16px;
          border-top: 1px solid var(--color-border);
          background: var(--color-background);
        }
        :host([data-align='end']) {
          justify-content: flex-end;
        }
        :host([data-align='between']) {
          justify-content: space-between;
        }
      }
    `,
  ],
})
export class CardActionsComponent {
  readonly align = input<'start' | 'end' | 'between'>('start');
}
