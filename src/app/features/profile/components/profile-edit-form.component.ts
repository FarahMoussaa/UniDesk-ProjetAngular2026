import { ButtonComponent } from '../../../shared/components/button/button.component';
import { InputDirective } from '../../../shared/directives/input.directive';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field.component';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Student, StudentUpdate } from '../../../core/models/student.model';
@Component({
  selector: 'app-profile-edit-form',
  imports: [FormFieldComponent, InputDirective, ButtonComponent, ReactiveFormsModule],
  templateUrl: './profile-edit-form.component.html',
})
export class ProfileEditFormComponent {
  private readonly fb = inject(FormBuilder);
  @Input() saving = false;
  @Output() saved = new EventEmitter<StudentUpdate>();
  readonly fields = [
    { key: 'firstName', label: 'First name', type: 'text' },
    { key: 'lastName', label: 'Last name', type: 'text' },
    { key: 'email', label: 'Email address', type: 'email' },
    { key: 'academicLevel', label: 'Academic level', type: 'text' },
    { key: 'specialization', label: 'Specialization', type: 'text' },
    { key: 'avatarUrl', label: 'Profile image URL', type: 'url' },
  ] as const;
  readonly form = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.maxLength(50), Validators.pattern(/\S/)]],
    lastName: ['', [Validators.required, Validators.maxLength(50), Validators.pattern(/\S/)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    academicLevel: ['', Validators.maxLength(80)],
    specialization: ['', Validators.maxLength(100)],
    avatarUrl: ['', Validators.pattern(/^https?:\/\/[^\s]+$/i)],
  });
  @Input({ required: true }) set student(value: Student) {
    this.form.patchValue({ ...value, avatarUrl: value.avatarUrl || '' });
  }
  submit() {
    this.form.markAllAsTouched();
    if (this.form.valid && !this.saving) this.saved.emit(this.form.getRawValue());
  }
}
