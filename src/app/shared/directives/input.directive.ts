import { Directive, ElementRef, inject, input } from '@angular/core';
import { FORM_FIELD_CONTEXT } from '../components/form-field/form-field-context';
@Directive({
  selector: 'input[appInput],select[appInput],textarea[appInput]',
  host: {
    class: 'app-input',
    '[attr.id]': 'field?.controlId() || id() || existingId',
    '[class.app-input-error]': 'field?.invalid() || false',
    '[attr.aria-invalid]': 'field?.invalid() ? "true" : null',
    '[attr.aria-required]': 'field?.isRequired() ? "true" : null',
    '[attr.aria-describedby]': 'field?.describedBy() || null',
  },
})
export class InputDirective {
  readonly id = input<string | null>();
  private readonly element = inject(ElementRef<HTMLElement>);
  readonly existingId = this.element.nativeElement.getAttribute('id');
  readonly field = inject(FORM_FIELD_CONTEXT, { optional: true });
}
