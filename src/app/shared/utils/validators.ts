import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Rejects values made only of spaces (Validators.required accepts "   "). */
export const notBlank: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = control.value;
  return typeof value === 'string' && value.length > 0 && value.trim().length === 0
    ? { notBlank: true }
    : null;
};
