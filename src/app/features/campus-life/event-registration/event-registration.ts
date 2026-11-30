import { DatePipe } from '@angular/common';
import { Component, Input, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  ArrowLeft,
  CalendarDays,
  CircleCheck,
  LoaderCircle,
  LucideAngularModule,
  MapPin,
} from 'lucide-angular';
import { CampusEvent, getEventStatus, remainingSeats } from '../../../core/models/event.model';
import {
  RegistrationFormValue,
  STUDY_LEVELS,
  StudyLevel,
} from '../../../core/models/registration.model';
import { CurrentUserService } from '../../../core/services/current-user.service';
import { studentFullName } from '../../../core/models/student.model';
import { EventService } from '../../../core/services/event.service';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { LoadingSpinner } from '../../../shared/components/loading-spinner/loading-spinner';
import {
  alreadyRegisteredValidator,
  noWhitespaceValidator,
  universityEmailValidator,
} from '../../../shared/validators/registration.validators';

export const UNIVERSITY_DOMAIN = 'etu.univ.tn';

/**
 * Formulaire d'inscription à un événement (Reactive Forms).
 *
 * Reactive Forms = le formulaire est décrit dans le TypeScript (FormGroup /
 * FormControl) et le template s'y connecte avec [formGroup] et formControlName.
 * Avantages : validation testable, validateurs personnalisés et asynchrones.
 */
@Component({
  selector: 'app-event-registration',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    DatePipe,
    LucideAngularModule,
    LoadingSpinner,
    EmptyState,
  ],
  templateUrl: './event-registration.html',
})
export class EventRegistration implements OnInit {
  @Input() id!: string; // paramètre :id de la route

  private readonly fb = inject(FormBuilder);
  private readonly users = inject(CurrentUserService);
  readonly eventService = inject(EventService);
  private readonly router = inject(Router);

  readonly icons = { ArrowLeft, CalendarDays, CircleCheck, LoaderCircle, MapPin };
  readonly levels = STUDY_LEVELS;
  readonly domain = UNIVERSITY_DOMAIN;
  readonly motivationMax = 300;

  readonly event = signal<CampusEvent | null>(null);
  readonly loading = signal(true);
  readonly submitting = signal(false);
  readonly submitted = signal(false);
  readonly serverError = signal<string | null>(null);

  /**
   * Définition du formulaire.
   * Chaque champ : [valeur initiale, validateurs synchrones, validateurs asynchrones]
   * nonNullable : reset() remet la valeur initiale au lieu de null.
   */
  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(3), noWhitespaceValidator]],
    email: [
      '',
      {
        validators: [
          Validators.required,
          Validators.email,
          universityEmailValidator(UNIVERSITY_DOMAIN),
        ],
        asyncValidators: [
          alreadyRegisteredValidator((email) =>
            this.eventService.emailAlreadyRegistered(Number(this.id), email),
          ),
        ],
        updateOn: 'blur' as const, // la vérification serveur se fait quand on quitte le champ
      },
    ],
    studentNumber: ['', [Validators.required, Validators.pattern(/^[A-Z0-9-]{6,24}$/i)]],
    phone: ['', [Validators.required, Validators.pattern(/^[2-9]\d{7}$/)]],
    level: ['L2' as StudyLevel, Validators.required],
    motivation: ['', Validators.maxLength(this.motivationMax)],
    acceptRules: [false, Validators.requiredTrue],
  });

  /** Raccourci pour le template : form.controls.email => f.email */
  get f() {
    return this.form.controls;
  }

  ngOnInit(): void {
    this.users.getCurrentStudent().subscribe({
      next: (student) => {
        this.form.patchValue({
          fullName: studentFullName(student),
          email: student.email,
          studentNumber: student.studentId,
          level: student.studyLevel ?? 'L2',
        });
      },
      error: () => this.serverError.set('Unable to load your profile. Please retry.'),
    });
    this.eventService.getEventById(Number(this.id)).subscribe({
      next: (event) => {
        this.event.set(event);
        this.loading.set(false);
        this.form.controls.email.updateValueAndValidity(); // lance la vérification "déjà inscrit"
      },
      error: () => this.loading.set(false),
    });
  }

  /** Les inscriptions ne sont ouvertes que pour un événement "à venir". */
  isOpen(event: CampusEvent): boolean {
    return getEventStatus(event) === 'upcoming' && remainingSeats(event) > 0;
  }

  /** Un champ est affiché en rouge seulement après que l'utilisateur l'a touché. */
  isInvalid(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || control.dirty);
  }

  onSubmit(): void {
    const event = this.event();
    if (!event) return;

    if (this.form.invalid || this.form.pending) {
      this.form.markAllAsTouched(); // affiche toutes les erreurs d'un coup
      return;
    }

    this.submitting.set(true);
    this.serverError.set(null);

    // getRawValue() renvoie toutes les valeurs ; on retire acceptRules qui n'est pas stocké
    const { acceptRules, ...value } = this.form.getRawValue();
    const payload: RegistrationFormValue = value;

    this.eventService.register(event, payload).subscribe({
      next: () => {
        this.submitting.set(false);
        this.submitted.set(true);
      },
      error: () => {
        this.submitting.set(false);
        this.serverError.set('Registration failed. Please try again in a moment.');
      },
    });
  }

  goToMyEvents(): void {
    this.router.navigate(['/campus-life/my-events']);
  }
}
