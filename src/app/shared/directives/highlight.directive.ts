import { Directive, ElementRef, effect, inject, input } from '@angular/core';

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

@Directive({ selector: '[appHighlight]' })
export class HighlightDirective {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly text = input.required<string>({ alias: 'appHighlight' });
  readonly term = input('', { alias: 'highlightTerm' });

  constructor() {
    effect(() => {
      this.el.nativeElement.innerHTML = this.render(this.text(), this.term().trim());
    });
  }

  private render(text: string, term: string): string {
    if (!term) return escapeHtml(text);
    const parts = text.split(new RegExp(`(${escapeRegExp(term)})`, 'gi'));
    return parts
      .map((part, i) =>
        i % 2 === 1
          ? `<mark class="rounded bg-accent/30 px-0.5 text-inherit">${escapeHtml(part)}</mark>`
          : escapeHtml(part),
      )
      .join('');
  }
}
