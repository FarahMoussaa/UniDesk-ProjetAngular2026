import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormFieldComponent } from './form-field.component';
import { InputDirective } from '../../directives/input.directive';
import { DateInputComponent } from '../date-input/date-input.component';

@Component({
  imports: [FormFieldComponent, InputDirective, DateInputComponent, ReactiveFormsModule],
  template: `<app-form-field
      label="Email"
      fieldId="shared-email"
      hint="Use your university address."
      [control]="email"
      ><input appInput [formControl]="email" /></app-form-field
    ><app-form-field label="Date" fieldId="shared-date" [control]="date"
      ><app-date-input [formControl]="date"
    /></app-form-field>`,
})
class FieldHost {
  email = new FormControl('', [Validators.required, Validators.email]);
  date = new FormControl('', Validators.required);
}
describe('Shared field accessibility and validation', () => {
  it('connects labels and hints to controls and only shows errors after interaction', () => {
    const fixture = TestBed.createComponent(FieldHost);
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#shared-email');
    expect(fixture.nativeElement.querySelector('label').htmlFor).toBe(input.id);
    expect(input.getAttribute('aria-describedby')).toBe('shared-email-hint');
    expect(input.getAttribute('aria-invalid')).toBeNull();
    fixture.componentInstance.email.markAsTouched();
    fixture.detectChanges();
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toContain('shared-email-error');
    expect(fixture.nativeElement.querySelector('#shared-email-error').textContent).toContain(
      'required',
    );
    fixture.componentInstance.email.setValue('student@university.edu');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#shared-email-error')).toBeNull();
  });
  it('assigns the date label to the visible field without duplicating the hidden picker ID', () => {
    const fixture = TestBed.createComponent(FieldHost);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('#shared-date').length).toBe(1);
    const date: HTMLInputElement = fixture.nativeElement.querySelector('#shared-date');
    expect(date.type).toBe('text');
    date.value = '31/02/2026';
    date.dispatchEvent(new Event('input'));
    date.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#shared-date-error').textContent).toContain(
      'DD/MM/YYYY',
    );
  });
});
