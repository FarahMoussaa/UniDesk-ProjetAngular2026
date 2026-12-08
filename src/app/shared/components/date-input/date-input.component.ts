import { InputDirective } from '../../directives/input.directive';
import { ButtonComponent } from '../button/button.component';
import { FORM_FIELD_CONTEXT } from '../form-field/form-field-context';
import { Component, ElementRef, Input, ViewChild, inject, forwardRef } from '@angular/core';
import {
  AbstractControl,
  ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ValidationErrors,
  Validator,
} from '@angular/forms';
import { IconComponent } from '../icon.component';
@Component({
  selector: 'app-date-input',
  imports: [IconComponent, ButtonComponent, InputDirective],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DateInputComponent), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => DateInputComponent), multi: true },
  ],
  template: `<div class="date-field" [class.date-error]="field?.invalid()">
    <input
      appInput
      [attr.id]="field?.controlId() || null"
      [attr.aria-describedby]="field?.describedBy() || null"
      [attr.aria-invalid]="field?.invalid() ? 'true' : null"
      type="text"
      inputmode="numeric"
      maxlength="10"
      placeholder="DD/MM/YYYY"
      [attr.aria-label]="label + ' (DD/MM/YYYY)'"
      [attr.name]="name"
      [value]="display"
      [disabled]="disabled"
      (input)="edit($event)"
      (blur)="touch()"
    /><button
      appButton
      variant="ghost"
      size="icon"
      type="button"
      [disabled]="disabled"
      (click)="pick()"
      [attr.aria-label]="'Choose ' + label.toLowerCase()"
    >
      <app-icon name="CalendarDays" [size]="18" /></button
    ><input
      #picker
      type="date"
      tabindex="-1"
      aria-hidden="true"
      class="native-picker"
      [value]="iso"
      [disabled]="disabled"
      (change)="selected($event)"
    />
  </div>`,
  styles: [
    `
      :host {
        display: block;
      }
      .date-field {
        position: relative;
      }
      .date-field > input[type='text'] {
        padding-right: 48px;
      }
      .date-field > button {
        position: absolute;
        right: 3px;
        top: 3px;
      }
      .native-picker {
        position: absolute;
        right: 0;
        bottom: 0;
        width: 1px;
        height: 1px;
        opacity: 0;
        pointer-events: none;
      }
    `,
  ],
})
export class DateInputComponent implements ControlValueAccessor, Validator {
  readonly field = inject(FORM_FIELD_CONTEXT, { optional: true });
  @Input() label = 'Date';
  @Input() name = '';
  @ViewChild('picker', { static: true }) picker!: ElementRef<HTMLInputElement>;
  display = '';
  iso = '';
  disabled = false;
  private change: (value: string) => void = () => {};
  private touched: () => void = () => {};
  private validationChanged: () => void = () => {};
  private parse(text: string): string | null {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
    if (!m) return null;
    const iso = `${m[3]}-${m[2]}-${m[1]}`;
    const d = new Date(iso + 'T00:00:00');
    return Number.isFinite(d.getTime()) &&
      d.getFullYear() === Number(m[3]) &&
      d.getMonth() + 1 === Number(m[2]) &&
      d.getDate() === Number(m[1])
      ? iso
      : null;
  }
  writeValue(value: string | null): void {
    this.iso = value?.slice(0, 10) ?? '';
    this.display = /^\d{4}-\d{2}-\d{2}$/.test(this.iso)
      ? this.iso.split('-').reverse().join('/')
      : this.iso;
  }
  registerOnChange(fn: (value: string) => void): void {
    this.change = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.touched = fn;
  }
  setDisabledState(value: boolean): void {
    this.disabled = value;
  }
  registerOnValidatorChange(fn: () => void): void {
    this.validationChanged = fn;
  }
  validate(_: AbstractControl): ValidationErrors | null {
    return this.display && !this.parse(this.display) ? { dateFormat: true } : null;
  }
  edit(event: Event): void {
    this.display = (event.target as HTMLInputElement).value;
    const valid = this.parse(this.display);
    if (valid || !this.display) {
      this.iso = valid ?? '';
      this.change(this.iso);
    }
    this.validationChanged();
  }
  touch(): void {
    this.touched();
  }
  pick(): void {
    const el = this.picker.nativeElement;
    if (typeof el.showPicker === 'function') el.showPicker();
    else {
      el.focus();
      el.click();
    }
  }
  selected(event: Event): void {
    this.writeValue((event.target as HTMLInputElement).value);
    this.change(this.iso);
    this.touched();
    this.validationChanged();
  }
}
