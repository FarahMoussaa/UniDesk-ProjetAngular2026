import { Component, inject, signal } from '@angular/core';
import { CurrentUserService } from '../../core/services/current-user.service';
import { Student, StudentUpdate } from '../../core/models/student.model';
import { ProfileCardComponent } from './components/profile-card.component';
import { ProfileEditFormComponent } from './components/profile-edit-form.component';
@Component({
  selector: 'app-profile',
  imports: [ProfileCardComponent, ProfileEditFormComponent],
  template: `<div class="space-y-6">
    <h1 class="text-3xl font-bold text-primary">My profile</h1>
    @if (error()) {
      <p role="alert" class="text-error">{{ error() }}</p>
      <button class="ud-button" (click)="load()">Reload</button>
    }
    @if (message()) {
      <p role="status" class="text-success">{{ message() }}</p>
    }
    @if (loading()) {
      <p role="status">Loading profile…</p>
    } @else if (student(); as s) {
      <div class="grid gap-6 lg:grid-cols-2">
        <app-profile-card [student]="s" /><app-profile-edit-form
          [student]="s"
          [saving]="saving()"
          (saved)="save($event)"
        />
      </div>
    }
  </div>`,
})
export class ProfilePage {
  private users = inject(CurrentUserService);
  readonly student = signal<Student | null>(null);
  readonly saving = signal(false);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly message = signal('');
  ngOnInit() {
    this.load();
  }
  load() {
    this.loading.set(true);
    this.error.set('');
    this.users.getCurrentStudent().subscribe({
      next: (s) => {
        this.student.set(s);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Unable to load profile.');
        this.loading.set(false);
      },
    });
  }
  save(value: StudentUpdate) {
    if (this.saving()) return;
    this.saving.set(true);
    this.error.set('');
    this.message.set('');
    this.users.updateStudent(value).subscribe({
      next: (s) => {
        this.student.set(s);
        this.saving.set(false);
        this.message.set('Profile updated.');
      },
      error: () => {
        this.error.set('Unable to save profile.');
        this.saving.set(false);
      },
    });
  }
}
