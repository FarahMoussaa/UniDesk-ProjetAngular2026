import { ChangeDetectionStrategy, Component, input } from '@angular/core';
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector:
    'article[appCard],section[appCard],div[appCard],aside[appCard],header[appCard],a[appCard],ul[appCard],li[appCard]',
  template: '<ng-content />',
  host: {
    class: 'card',
    '[class.card-interactive]': 'interactive()',
    '[attr.data-variant]': 'variant()',
    '[attr.data-appearance]': 'appearance()',
    '[attr.data-scrollable]': 'scrollable()',
    '[class.flex]': 'layout() === "column" || layout() === "flex"',
    '[class.flex-col]': 'layout() === "column"',
    '[class.grid]': 'layout() === "grid"',
    '[style.height]': 'fill() ? "100%" : null',
    '[style.padding]':
      'padding() === "none" ? null : padding() === "sm" ? "16px" : padding() === "lg" ? "32px" : "24px"',
  },
  styles: [
    `
      @layer components {
        :host {
          overflow: hidden;
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-card);
          box-shadow: 0 1px 3px #063d6008;
        }
        :host([data-scrollable='true']) {
          overflow-x: auto;
        }
        :host([data-appearance='plain']) {
          border: 0;
          background: transparent;
          box-shadow: none;
          border-radius: 0;
          overflow: visible;
        }
        :host([data-variant='media']) {
          --card-media-ratio: 16/10;
          --card-content-padding: 20px;
        }
        :host([data-variant='compact']) {
          --card-content-padding: 16px;
        }
        :host([data-variant='default']) {
          --card-content-padding: 24px;
        }
        :host(.card-interactive) {
          transition:
            transform 0.2s,
            box-shadow 0.2s;
        }
        :host(.card-interactive:hover) {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px #063d6010;
        }
        @media (prefers-reduced-motion: reduce) {
          :host(.card-interactive) {
            transition: none;
            transform: none;
          }
        }
      }
    `,
  ],
})
export class CardComponent {
  readonly scrollable = input(false);
  readonly appearance = input<'surface' | 'plain'>('surface');
  readonly padding = input<'none' | 'sm' | 'md' | 'lg'>('none');
  readonly fill = input(false);
  readonly layout = input<'block' | 'column' | 'flex' | 'grid'>('block');
  readonly variant = input<'default' | 'compact' | 'media'>('default');
  readonly interactive = input(false);
}
