import { InjectionToken } from '@angular/core';
export interface FormFieldContext {
  controlId(): string;
  describedBy(): string | null;
  isRequired(): boolean;
  invalid(): boolean;
}
export const FORM_FIELD_CONTEXT = new InjectionToken<FormFieldContext>('FORM_FIELD_CONTEXT');
