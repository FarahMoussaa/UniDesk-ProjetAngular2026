import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LoadingSpinnerComponent } from '../../shared/components/ui/loading-spinner/loading-spinner.component';
import { FeedbackMessageComponent } from '../../shared/components/feedback/feedback-message.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { ModalDialogComponent } from '../../shared/components/modal-dialog/modal-dialog.component';
import { DestroyRef, Component, inject, signal, OnInit } from '@angular/core';
import { CurrentUserService } from '../../core/services/current-user.service';
import { Student, StudentUpdate } from '../../core/models/student.model';
import { ProfileCardComponent } from './components/profile-card.component';
import { ProfileEditFormComponent } from './components/profile-edit-form.component';
@Component({
  selector: 'app-profile',
  imports: [
    ModalDialogComponent,
    ProfileCardComponent,
    ProfileEditFormComponent,
    ButtonComponent,
    PageHeaderComponent,
    FeedbackMessageComponent,
    LoadingSpinnerComponent,
  ],
  template: `<div class="space-y-6">
    <app-page-header title="My profile" variant="hero">
      <button
        appButton
        variant="primary"
        type="button"
        [disabled]="!student()"
        (click)="openEdit()"
      >
        Edit profile
      </button>
    </app-page-header>
    @if (error()) {
      <app-feedback [message]="error()" />
      <button appButton variant="secondary" (click)="load()">Reload</button>
    }
    @if (message()) {
      <app-feedback tone="success" [message]="message()" />
    }
    @if (loading()) {
      <app-loading-spinner label="Loading profile…" />
    } @else if (student(); as s) {
      <div class="max-w-3xl"><app-profile-card [student]="s" /></div>
      @if (editing()) {
        <app-modal-dialog title="Edit profile" [busy]="saving()" (closed)="editing.set(false)">
          @if (error()) {
            <app-feedback [message]="error()" />
          }
          <app-profile-edit-form [student]="s" [saving]="saving()" (saved)="save($event)" />
        </app-modal-dialog>
      }
    }
  </div>`,
})
export class ProfilePage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  readonly editing = signal(false);
  private readonly users = inject(CurrentUserService);
  readonly student = signal<Student | null>(null);
  readonly saving = signal(false);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly message = signal('');
  ngOnInit(): void {
    this.load();
  }
  openEdit(): void {
    this.error.set('');
    this.editing.set(true);
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.users
      .getCurrentStudent()
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (student) => this.student.set(student),
        error: () => {
          this.error.set('Unable to load profile.');
        },
      });
  }
  save(value: StudentUpdate): void {
    if (this.saving()) return;
    this.saving.set(true);
    this.error.set('');
    this.message.set('');
    this.users
      .updateStudent(value)
      .pipe(
        finalize(() => this.saving.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (student) => {
          this.student.set(student);
          this.message.set('Profile updated.');
          this.editing.set(false);
        },
        error: () => {
          this.error.set('Unable to save profile.');
        },
      });
  }
}
