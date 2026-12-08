import { CardComponent } from '../../../shared/components/card/card.component';
import { Component, Input } from '@angular/core';
import { Student } from '../../../core/models/student.model';
@Component({
  imports: [CardComponent],
  selector: 'app-profile-card',
  template: `<section appCard class="ud-panel" padding="md">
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
  </section>`,
})
export class ProfileCardComponent {
  @Input({ required: true }) student!: Student;
  imageFailed = false;
}
