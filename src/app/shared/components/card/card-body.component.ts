import { ChangeDetectionStrategy, Component } from '@angular/core';
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'div[appCardBody]',
  template: '<ng-content/>',
  host: { class: 'card-body' },
  styles: [
    `
      @layer components {
        :host {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-width: 0;
          gap: 12px;
          padding: var(--card-content-padding, 20px);
        }
      }
    `,
  ],
})
export class CardBodyComponent {}
