import { FeedbackMessageComponent } from '../../shared/components/feedback/feedback-message.component';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { InputDirective } from '../../shared/directives/input.directive';
import { FormFieldComponent } from '../../shared/components/form-field/form-field.component';
import { ModalDialogComponent } from '../../shared/components/modal-dialog/modal-dialog.component';
import { FormModalService } from '../../core/services/form-modal.service';
import { DestroyRef, Component, computed, effect, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import {
  DELIVERY_METHODS,
  DeliveryMethod,
  NewRequestPayload,
} from '../../core/models/request.model';
import { DocumentChecklistApi } from '../../core/services/document-checklist-api';
import { RequestTrackingApi } from '../../core/services/request-tracking-api';
import { generateReference } from '../../core/utils/request.utils';

import { notBlank } from '../../shared/utils/validators';
import { ToastService } from '../../core/services/toast.service';
@Component({
  selector: 'app-request-create-page',
  imports: [
    FormFieldComponent,
    InputDirective,
    ButtonComponent,
    FeedbackMessageComponent,
    ModalDialogComponent,
    ReactiveFormsModule,
    RouterLink,
  ],
  templateUrl: './request-create-page.component.html',
})
export class RequestCreatePageComponent {
  private readonly destroyRef = inject(DestroyRef);
  readonly modals = inject(FormModalService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly requestApi = inject(RequestTrackingApi);
  private readonly procedureApi = inject(DocumentChecklistApi);
  private readonly notifications = inject(ToastService);
  /** Optional query parameter ?procedureId=... (bound by withComponentInputBinding). */
  readonly procedureId = input<string>();

  protected readonly deliveryMethods = DELIVERY_METHODS;
  protected readonly procedures = toSignal(this.procedureApi.getProcedures(), {
    initialValue: [],
  });

  protected readonly form = this.fb.group({
    procedureId: this.fb.control<number | null>(null, [Validators.required]),
    subject: [
      '',
      [Validators.required, notBlank, Validators.minLength(5), Validators.maxLength(80)],
    ],
    description: [
      '',
      [Validators.required, notBlank, Validators.minLength(20), Validators.maxLength(500)],
    ],
    contactEmail: ['', [Validators.required, Validators.email]],
    contactPhone: ['', [Validators.pattern(/^\+?[0-9 ]{8,15}$/)]],
    deliveryMethod: this.fb.control<DeliveryMethod>('Pick up at the office'),
    deliveryAddress: [''],
    certified: [false, [Validators.requiredTrue]],
  });

  protected readonly submitting = signal(false);
  protected readonly submitError = signal(false);

  private readonly deliveryMethod = toSignal(this.form.controls.deliveryMethod.valueChanges, {
    initialValue: this.form.controls.deliveryMethod.value,
  });
  protected readonly selectedProcedureId = toSignal(this.form.controls.procedureId.valueChanges, {
    initialValue: this.form.controls.procedureId.value,
  });
  protected readonly needsAddress = computed(() => this.deliveryMethod() === 'Postal mail');

  constructor() {
    // Preselect the procedure when we arrive from the Services Hub or the checklist.
    effect(() => {
      const list = this.procedures();
      const id = Number(this.procedureId());
      if (list.length > 0 && id && list.some((p) => p.id === id)) {
        this.form.controls.procedureId.setValue(id);
      }
    });

    // Conditional validation: the address is only required for postal delivery.
    effect(() => {
      const address = this.form.controls.deliveryAddress;
      if (this.needsAddress()) {
        address.setValidators([Validators.required, notBlank, Validators.minLength(10)]);
      } else {
        address.clearValidators();
        address.setValue('');
      }
      address.updateValueAndValidity();
    });
  }

  protected submit(): void {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const procedure = this.procedures().find((p) => p.id === value.procedureId);
    if (!procedure) return;

    const now = new Date().toISOString();
    const payload: NewRequestPayload = {
      reference: generateReference(),
      procedureId: procedure.id,
      procedureTitle: procedure.title,
      serviceName: procedure.service?.name ?? '',
      subject: value.subject.trim(),
      description: value.description.trim(),
      contactEmail: value.contactEmail.trim(),
      contactPhone: value.contactPhone.trim() || undefined,
      deliveryMethod: value.deliveryMethod,
      deliveryAddress:
        value.deliveryMethod === 'Postal mail' ? value.deliveryAddress.trim() : undefined,
      status: 'Submitted',
      createdAt: now,
      updatedAt: now,
      history: [{ status: 'Submitted', date: now, note: 'Request submitted by the student.' }],
      comments: [],
    };

    this.submitting.set(true);
    this.submitError.set(false);

    this.requestApi
      .createRequest(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (created) => {
          this.notifications.success(`Request ${created.reference} submitted successfully.`);
          this.modals.complete('/requests/' + created.id + '?created=1');
        },
        error: () => {
          this.submitting.set(false);
          this.submitError.set(true);
          this.notifications.error('Your request could not be submitted.');
        },
      });
  }
}
