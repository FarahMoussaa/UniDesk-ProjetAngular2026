import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  effect,
  forwardRef,
  inject,
  input,
} from '@angular/core';
import { AbstractControl, Validators } from '@angular/forms';
import { FORM_FIELD_CONTEXT, FormFieldContext } from './form-field-context';
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-form-field',
  providers: [{ provide: FORM_FIELD_CONTEXT, useExisting: forwardRef(() => FormFieldComponent) }],
  host: { class: 'app-form-field' },
  template: `<label [attr.for]="controlId()" class="field-label"
      >{{ label() }}
      @if (isRequired()) {
        <span class="text-error" aria-label="required"> *</span>
      } @else if (optional()) {
        <span class="font-normal text-secondary"> (optional)</span>
      }</label
    ><ng-content />
    @if (hint()) {
      <p class="field-hint" [id]="controlId() + '-hint'">{{ hint() }}</p>
    }
    @if (control()?.pending) {
      <p class="field-hint" role="status">Checking…</p>
    }
    @if (message(); as text) {
      <p class="field-error" [id]="controlId() + '-error'" role="alert">{{ text }}</p>
    }`,
  styles: [
    `
      @layer components {
        :host {
          display: block;
          min-width: 0;
        }
        .field-label {
          display: block;
          margin-bottom: 6px;
          font-size: 14px;
          font-weight: 500;
          color: var(--color-text);
        }
        .field-hint {
          font-size: 12px;
          line-height: 1.5;
          color: var(--color-secondary);
          margin-top: 6px;
        }
        .field-error {
          font-size: 12px;
          line-height: 1.5;
          color: var(--color-error);
          margin-top: 6px;
        }
      }
    `,
  ],
})
export class FormFieldComponent implements FormFieldContext {
  private static nextId = 0;
  private readonly generated = 'field-' + ++FormFieldComponent.nextId;
  readonly fieldId = input('');
  readonly label = input.required<string>();
  readonly hint = input('');
  readonly optional = input(true);
  readonly required = input(false);
  readonly submitted = input(false);
  readonly control = input<AbstractControl | null>(null);
  readonly errorMessages = input<Record<string, string>>({});
  constructor() {
    const cdr = inject(ChangeDetectorRef);
    effect((cleanup) => {
      const control = this.control();
      if (!control) return;
      const sub = control.events.subscribe(() => cdr.markForCheck());
      cleanup(() => sub.unsubscribe());
    });
  }
  controlId(): string {
    return this.fieldId() || this.generated;
  }
  isRequired(): boolean {
    const c = this.control();
    return (
      this.required() ||
      !!c?.hasValidator(Validators.required) ||
      !!c?.hasValidator(Validators.requiredTrue)
    );
  }
  invalid(): boolean {
    const c = this.control();
    return (
      !!c?.invalid &&
      (!!c.touched || !!c.dirty || this.submitted() || !!c.hasError('alreadyRegistered'))
    );
  }
  describedBy(): string | null {
    return (
      [
        this.hint() ? this.controlId() + '-hint' : '',
        this.message() ? this.controlId() + '-error' : '',
      ]
        .filter(Boolean)
        .join(' ') || null
    );
  }
  message(): string | null {
    if (!this.invalid()) return null;
    const errors = this.control()?.errors ?? {};
    const key = errors['dateFormat'] ? 'dateFormat' : Object.keys(errors)[0];
    if (!key) return null;
    const custom = this.errorMessages()[key];
    if (custom) return custom;
    switch (key) {
      case 'required':
      case 'notBlank':
      case 'whitespace':
        return 'This field is required.';
      case 'email':
        return 'Enter a valid email address.';
      case 'minlength':
        return `Enter at least ${errors[key].requiredLength} characters.`;
      case 'maxlength':
        return `Use no more than ${errors[key].requiredLength} characters.`;
      case 'dateFormat':
        return 'Enter a valid date using DD/MM/YYYY.';
      case 'notFutureDate':
        return 'Choose today or an earlier date.';
      case 'universityEmail':
        return `Use your university email ending in @${errors[key].domain}.`;
      case 'alreadyRegistered':
        return 'This email is already registered for this event.';
      case 'pattern':
        return this.hint() || 'Please use the requested format.';
      default:
        return 'Please check this field.';
    }
  }
}
