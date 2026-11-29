import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Student, StudentUpdate } from '../../../core/models/student.model';
@Component({
  selector: 'app-profile-edit-form',
  imports: [ReactiveFormsModule],
  template: `<form class="ud-panel space-y-4" [formGroup]="form" (ngSubmit)="submit()">
    <h2 class="ud-heading">Edit profile</h2>
    @for (field of fields; track field) {
      <label class="block"
        >{{ field
        }}<input
          class="ud-input"
          [formControlName]="field"
          [type]="field === 'email' ? 'email' : 'text'"
        />
        @if (form.get(field)?.touched && form.get(field)?.invalid) {
          <span class="text-error" role="alert">Please enter a valid {{ field }}.</span>
        }
      </label>
    }
    <button class="ud-button" [disabled]="form.invalid || saving">
      {{ saving ? 'Saving…' : 'Save profile' }}
    </button>
  </form>`,
})
export class ProfileEditFormComponent {
  private fb = inject(FormBuilder);
  @Input() saving = false;
  @Output() saved = new EventEmitter<StudentUpdate>();
  readonly fields = [
    'firstName',
    'lastName',
    'email',
    'academicLevel',
    'specialization',
    'avatarUrl',
  ];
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
