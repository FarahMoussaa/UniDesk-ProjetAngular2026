import {
  ChangeDetectionStrategy,
  booleanAttribute,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { IconComponent } from '../icon.component';
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'button[appButton],a[appButton]',
  imports: [IconComponent],
  template: `@if (loading()) {
      <app-icon name="LoaderCircle" [size]="18" class="animate-spin" />
    } @else if (icon()) {
      <app-icon [name]="icon()" [size]="18" />
    }
    <ng-content />`,
  host: {
    class: 'app-button',
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
    '[attr.data-layout]': 'layout()',
    '[attr.type]': 'isButton ? type() : null',
    '[attr.disabled]': 'isButton && blocked() ? "" : null',
    '[attr.aria-disabled]': 'blocked() ? "true" : null',
    '[attr.aria-busy]': 'loading() ? "true" : null',
    '[attr.tabindex]': '!isButton && blocked() ? -1 : null',
  },
  styles: [
    `
      @layer components {
        :host {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 42px;
          padding: 10px 16px;
          border: 1px solid transparent;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          line-height: 1.25;
          text-decoration: none;
          cursor: pointer;
          transition:
            background 0.15s,
            color 0.15s,
            box-shadow 0.15s;
        }
        :host([data-variant='content']) {
          text-align: inherit;
          padding: 0;
          min-height: 0;
          font: inherit;
          background: transparent;
          color: inherit;
        }
        :host([data-layout='block']) {
          display: block;
        }
        :host([data-variant='primary']) {
          background: var(--color-primary);
          color: white;
        }
        :host([data-variant='secondary']) {
          background: var(--color-surface);
          border-color: var(--color-border);
          color: var(--color-primary);
        }
        :host([data-variant='accent']) {
          background: var(--color-accent);
          color: var(--color-primary);
        }
        :host([data-variant='danger']) {
          background: var(--color-surface);
          border-color: color-mix(in srgb, var(--color-error) 25%, transparent);
          color: var(--color-error);
        }
        :host([data-variant='ghost']) {
          background: transparent;
          color: var(--color-primary);
        }
        :host(:hover:not([aria-disabled='true'])) {
          filter: brightness(0.96);
          box-shadow: 0 2px 8px #063d600d;
        }
        :host(:focus-visible) {
          outline: 2px solid var(--color-primary);
          outline-offset: 3px;
        }
        :host([aria-disabled='true']) {
          opacity: 0.5;
          cursor: not-allowed;
        }
        :host([data-size='sm']) {
          min-height: 34px;
          padding: 7px 10px;
          font-size: 12px;
          gap: 6px;
        }
        :host([data-size='icon']) {
          min-height: 36px;
          min-width: 36px;
          padding: 8px;
        }
      }
    `,
  ],
})
export class ButtonComponent {
  readonly layout = input<'row' | 'block'>('row');
  readonly variant = input<'primary' | 'secondary' | 'accent' | 'danger' | 'ghost' | 'content'>(
    'primary',
  );
  readonly size = input<'sm' | 'md' | 'icon'>('md');
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly icon = input('');
  readonly loading = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly isButton = inject(ElementRef<HTMLElement>).nativeElement.tagName === 'BUTTON';
  blocked(): boolean {
    return this.loading() || this.disabled();
  }
  constructor() {
    const element = inject(ElementRef<HTMLElement>).nativeElement;
    const handler = (event: Event) => {
      if (this.blocked()) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };
    element.addEventListener('click', handler, true);
    inject(DestroyRef).onDestroy(() => element.removeEventListener('click', handler, true));
  }
}
