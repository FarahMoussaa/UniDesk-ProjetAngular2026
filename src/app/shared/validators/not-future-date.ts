import { AbstractControl, ValidationErrors } from '@angular/forms';
export function notFutureDate(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return null;
  const date = new Date(control.value + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return !Number.isFinite(date.getTime()) || date > today ? { notFutureDate: true } : null;
}
