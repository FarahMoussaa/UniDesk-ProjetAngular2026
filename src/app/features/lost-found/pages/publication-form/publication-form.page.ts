import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, catchError, finalize, of, switchMap } from 'rxjs';
import { notBlank } from '../../../../shared/utils/validators';
import { LoadingSpinnerComponent } from '../../../../shared/components/ui/loading-spinner/loading-spinner.component';
import { FeedbackMessageComponent } from '../../../../shared/components/feedback/feedback-message.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { InputDirective } from '../../../../shared/directives/input.directive';
import { FormFieldComponent } from '../../../../shared/components/form-field/form-field.component';
import { DateInputComponent } from '../../../../shared/components/date-input/date-input.component';
import { ModalDialogComponent } from '../../../../shared/components/modal-dialog/modal-dialog.component';
import { FormModalService } from '../../../../core/services/form-modal.service';
import { DestroyRef, Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { CurrentUserService } from '../../../../core/services/current-user.service';
import { LostFoundService } from '../../services/lost-found.service';
import { ITEM_CATEGORIES, PublicationType, ItemCategory } from '../../models/lost-found-item.model';
import { notFutureDate } from '../../../../shared/validators/not-future-date';
@Component({
  selector: 'app-publication-form',
  imports: [
    FormFieldComponent,
    InputDirective,
    ButtonComponent,
    FeedbackMessageComponent,
    LoadingSpinnerComponent,
    DateInputComponent,
    ModalDialogComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './publication-form.page.html',
})
export class PublicationFormPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  readonly modals = inject(FormModalService);
  readonly ready = signal(false);
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(LostFoundService);
  private readonly users = inject(CurrentUserService);
  private readonly route = inject(ActivatedRoute);
  readonly categories = ITEM_CATEGORIES;
  readonly id = this.route.snapshot.paramMap.get('id');
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  private studentId = '';
  readonly fields = [
    { key: 'title', label: 'Title', kind: 'text', placeholder: 'e.g. Black wireless headphones' },
    {
      key: 'description',
      label: 'Description',
      kind: 'textarea',
      placeholder: 'Describe the item and details that could help identify it.',
    },
    {
      key: 'location',
      label: 'Location',
      kind: 'text',
      placeholder: 'e.g. Main library, second floor',
    },
    { key: 'date', label: 'Date', kind: 'date', placeholder: '' },
    { key: 'imageUrl', label: 'Image URL', kind: 'text', placeholder: 'https:// or /images/...' },
    {
      key: 'contactInfo',
      label: 'Contact information',
      kind: 'text',
      placeholder: 'Email or preferred contact method',
    },
  ] as const;
  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, notBlank, Validators.minLength(3), Validators.maxLength(80)]],
    description: [
      '',
      [Validators.required, notBlank, Validators.minLength(10), Validators.maxLength(500)],
    ],
    type: ['lost' as PublicationType, Validators.required],
    category: ['other' as ItemCategory, Validators.required],
    location: ['', [Validators.required, notBlank, Validators.maxLength(100)]],
    date: ['', [Validators.required, notFutureDate]],
    imageUrl: ['', Validators.pattern(/^(https?:\/\/[^\s]+|\/(?!\/)[^\s]+)$/i)],
    contactInfo: ['', Validators.maxLength(150)],
  });
  ngOnInit(): void {
    this.users
      .getCurrentStudent()
      .pipe(
        switchMap((user) => {
          this.studentId = user.id;
          return this.id
            ? this.service.getItem(this.id).pipe(
                catchError(() => {
                  this.error.set('Unable to load this publication.');
                  return EMPTY;
                }),
              )
            : of(null);
        }),
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (item) => {
          if (item && item.studentId !== this.studentId) {
            this.error.set('You can only edit your own publications.');
            return;
          }
          if (item) {
            this.form.patchValue({
              ...item,
              date: item.date.slice(0, 10),
              imageUrl: item.imageUrl ?? '',
              contactInfo: item.contactInfo ?? '',
            });
          }
          this.ready.set(true);
        },
        error: () => this.error.set('Unable to load your student profile. Please reload.'),
      });
  }
  save(): void {
    this.form.markAllAsTouched();
    if (!this.ready() || this.form.invalid || this.saving() || this.loading()) return;
    const value = this.form.getRawValue();
    this.saving.set(true);
    this.error.set('');
    const input = {
      ...value,
      title: value.title.trim(),
      description: value.description.trim(),
      location: value.location.trim(),
      studentId: this.studentId,
    };
    const request = this.id ? this.service.update(this.id, input) : this.service.create(input);
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => this.modals.complete('/lost-found/mine'),
      error: () => {
        this.error.set('Unable to save. Please try again.');
        this.saving.set(false);
      },
    });
  }
}
