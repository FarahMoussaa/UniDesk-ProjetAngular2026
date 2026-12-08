import { Directive, HostBinding, HostListener, inject, input } from '@angular/core';
import { Router, Params } from '@angular/router';
import { FormModalService } from '../../core/services/form-modal.service';
@Directive({ selector: 'a[appFormLink]' })
export class FormLinkDirective {
  readonly queryParams = input<Params | null>(null);
  private readonly router = inject(Router);
  readonly appFormLink = input.required<string>();
  private readonly modals = inject(FormModalService);
  @HostBinding('attr.href') get href(): string {
    return this.router.serializeUrl(
      this.router.createUrlTree([this.appFormLink()], { queryParams: this.queryParams() }),
    );
  }
  @HostListener('click', ['$event']) open(event: MouseEvent): void {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    this.modals.open(this.href);
  }
}
