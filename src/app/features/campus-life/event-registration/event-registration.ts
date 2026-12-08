import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { notBlank } from '../../../shared/utils/validators';
import { CardComponent } from '../../../shared/components/card/card.component';
import { MetadataItemComponent } from '../../../shared/components/metadata/metadata-item.component';
import { FeedbackMessageComponent } from '../../../shared/components/feedback/feedback-message.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { InputDirective } from '../../../shared/directives/input.directive';
import { FormFieldComponent } from '../../../shared/components/form-field/form-field.component';
import { ModalDialogComponent } from '../../../shared/components/modal-dialog/modal-dialog.component';
import { FormModalService } from '../../../core/services/form-modal.service';
import { AppDatePipe } from '../../../shared/pipes/app-date.pipe';
import { DestroyRef, Component, Input, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { CampusEvent, getEventStatus, remainingSeats } from '../../../core/models/event.model';
import {
  RegistrationFormValue,
  STUDY_LEVELS,
  StudyLevel,
} from '../../../core/models/registration.model';
import { CurrentUserService } from '../../../core/services/current-user.service';
import { studentFullName } from '../../../core/models/student.model';
import { EventService } from '../../../core/services/event.service';
import { EmptyStateComponent } from '../../../shared/components/ui/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../shared/components/ui/loading-spinner/loading-spinner.component';
import {
  alreadyRegisteredValidator,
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
    FormFieldComponent,
    InputDirective,
    ButtonComponent,
    FeedbackMessageComponent,
    MetadataItemComponent,
    CardComponent,
    ModalDialogComponent,
    AppDatePipe,
    ReactiveFormsModule,
    LoadingSpinnerComponent,
    EmptyStateComponent,
  ],
  templateUrl: './event-registration.html',
})
export class EventRegistration implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  readonly modals = inject(FormModalService);
  @Input() id!: string; // paramètre :id de la route

  private readonly fb = inject(FormBuilder);
  private readonly users = inject(CurrentUserService);
  readonly eventService = inject(EventService);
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
    fullName: ['', [Validators.required, Validators.minLength(3), notBlank]],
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
    this.users
      .getCurrentStudent()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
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
    this.eventService
      .getEventById(Number(this.id))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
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

  onSubmit(): void {
    const event = this.event();
    if (!event || this.submitting()) return;

    if (this.form.invalid || this.form.pending) {
      this.form.markAllAsTouched(); // affiche toutes les erreurs d'un coup
      return;
    }

    this.submitting.set(true);
    this.serverError.set(null);

    // getRawValue() renvoie toutes les valeurs ; on retire acceptRules qui n'est pas stocké
    const { acceptRules, ...value } = this.form.getRawValue();
    const payload: RegistrationFormValue = value;

    this.eventService
      .register(event, payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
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
    this.modals.complete('/campus-life/my-events');
  }
}
