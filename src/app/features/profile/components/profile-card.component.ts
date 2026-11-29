import { RouterLink } from '@angular/router';
import { Component, Input } from '@angular/core';
import { Student } from '../../../core/models/student.model';
@Component({
  selector: 'app-profile-card',
  imports: [RouterLink],
  template: `<section class="ud-panel">
    @if (student.avatarUrl && !imageFailed) {
      <img
        class="w-20 h-20 rounded-full object-cover"
        [src]="student.avatarUrl"
        alt="Student avatar"
        (error)="imageFailed = true"
      />
    } @else {
      <div
        class="rounded-full bg-primary text-white w-20 h-20 flex items-center justify-center text-2xl"
        aria-label="Student initials"
      >
        {{ student.firstName.charAt(0) }}{{ student.lastName.charAt(0) }}
      </div>
    }
    <h2 class="ud-heading">{{ student.firstName }} {{ student.lastName }}</h2>
    <p>{{ student.email }}</p>
    <p>Student ID: {{ student.studentId }}</p>
    <p>{{ student.academicLevel }} · {{ student.specialization }}</p>
    <a routerLink="/lost-found/mine" class="ud-button inline-block mt-6">View my publications</a>
  </section>`,
})
export class ProfileCardComponent {
  @Input({ required: true }) student!: Student;
  imageFailed = false;
}
