import { Directive, ElementRef, Input, Renderer2 } from '@angular/core';

/**
 * Highlights an element when its associated date is within the last 48 hours.
 * Used on Lost & Found cards and activity items to draw attention to recent items.
 */
@Directive({
  selector: '[appHighlightRecent]',
  standalone: true,
})
export class HighlightRecentDirective {
  private _date: string | null = null;

  @Input() set appHighlightRecent(value: string | null) {
    this._date = value;
    this.apply(value);
  }

  get appHighlightRecent(): string | null {
    return this._date;
  }

  constructor(
    private readonly el: ElementRef,
    private readonly renderer: Renderer2,
  ) {}

  private apply(dateString: string | null): void {
    this.renderer.removeClass(this.el.nativeElement, 'highlight-recent');
    if (!dateString) {
      return;
    }
    const date = new Date(dateString);
    const now = new Date();
    const hours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    if (hours >= 0 && hours <= 48) {
      this.renderer.addClass(this.el.nativeElement, 'highlight-recent');
    }
  }
}
