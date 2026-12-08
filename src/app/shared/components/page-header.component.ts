import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CardComponent } from './card/card.component';
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-page-header',
  imports: [CardComponent],
  host: { class: 'block' },
  template: `<header
    appCard
    [appearance]="variant === 'hero' ? 'surface' : 'plain'"
    [padding]="variant === 'hero' ? 'md' : 'none'"
    class="page-header"
    [class.hero]="variant === 'hero'"
  >
    <div>
      @if (eyebrow) {
        <p class="text-xs font-semibold uppercase tracking-widest text-secondary mb-2">
          {{ eyebrow }}
        </p>
      }
      <h1 class="text-3xl font-bold text-primary">{{ title }}</h1>
      @if (description) {
        <p class="mt-2 text-sm text-secondary">{{ description }}</p>
      }
    </div>
    <div class="flex flex-wrap gap-3"><ng-content /></div>
  </header>`,
  styles: [
    `
      @layer components {
        .page-header {
          display: flex !important;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 24px;
          padding-bottom: 20px !important;
          border-bottom: 1px solid var(--color-border) !important;
        }
        .page-header.hero {
          margin-bottom: 0;
          padding: 24px !important;
        }
        @media (max-width: 640px) {
          .page-header {
            align-items: flex-start;
            flex-direction: column;
          }
        }
      }
    `,
  ],
})
export class PageHeaderComponent {
  @Input() title = '';
  @Input() description = '';
  @Input() eyebrow = '';
  @Input() variant: 'default' | 'hero' = 'default';
}
