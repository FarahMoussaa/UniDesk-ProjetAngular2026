import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import {
  DELIVERY_METHODS,
  DeliveryMethod,
  NewRequestPayload,
} from '../../core/models/request.model';
import { DocumentChecklistApi } from '../../core/services/document-checklist-api';
import { RequestTrackingApi } from '../../core/services/request-tracking-api';
import { generateReference } from '../../core/utils/request.utils';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { notBlank } from '../../shared/utils/validators';
import { ToastService } from '../../core/services/toast.service';
type FormField =
  | 'procedureId'
  | 'subject'
  | 'description'
  | 'contactEmail'
  | 'contactPhone'
  | 'deliveryMethod'
  | 'deliveryAddress'
  | 'certified';

const FIELD_BASE = 'w-full rounded-lg border bg-surface px-3 text-sm focus:outline-none';

@Component({
  selector: 'app-request-create-page',
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent],
  template: `
    <app-page-header
      title="New request"
      description="Fill in the form to submit an administrative request."
    />

    <form
      [formGroup]="form"
      (ngSubmit)="submit()"
      novalidate
      class="max-w-3xl rounded-[14px] border border-border bg-surface p-6"
    >
      <p class="mb-6 text-sm text-muted">
        Fields marked with <span class="text-error">*</span> are required.
      </p>

      <div class="grid gap-5">
        <!-- Procedure -->
        <div>
          <label for="procedureId" class="mb-1.5 block text-[13px] font-medium text-secondary">
            Procedure <span class="text-error">*</span>
          </label>
          <select
            id="procedureId"
            formControlName="procedureId"
            [class]="inputClass('procedureId', 'h-11')"
            [attr.aria-invalid]="!!errorOf('procedureId')"
          >
            <option [ngValue]="null" disabled>Select a procedure</option>
            @for (p of procedures(); track p.id) {
              <option [ngValue]="p.id">{{ p.title }} ({{ p.service?.name }})</option>
            }
          </select>
          @if (errorOf('procedureId'); as message) {
            <p class="mt-1 text-xs text-error">{{ message }}</p>
          }
          @if (selectedProcedureId(); as procedureId) {
            <a
              [routerLink]="['/checklist', procedureId]"
              class="mt-2 inline-block text-xs font-medium text-primary underline"
            >
              Review the document checklist for this procedure
            </a>
          }
        </div>

        <!-- Subject -->
        <div>
          <label for="subject" class="mb-1.5 block text-[13px] font-medium text-secondary">
            Subject <span class="text-error">*</span>
          </label>
          <input
            id="subject"
            type="text"
            formControlName="subject"
            placeholder="Short title of your request"
            [class]="inputClass('subject', 'h-11')"
            [attr.aria-invalid]="!!errorOf('subject')"
          />
          @if (errorOf('subject'); as message) {
            <p class="mt-1 text-xs text-error">{{ message }}</p>
          }
        </div>

        <!-- Description -->
        <div>
          <label for="description" class="mb-1.5 block text-[13px] font-medium text-secondary">
            Description <span class="text-error">*</span>
          </label>
          <textarea
            id="description"
            rows="5"
            formControlName="description"
            placeholder="Explain what you need and why"
            [class]="inputClass('description', 'py-2.5')"
            [attr.aria-invalid]="!!errorOf('description')"
          ></textarea>
          <div class="mt-1 flex justify-between gap-3">
            <p class="text-xs text-error">{{ errorOf('description') }}</p>
            <p class="text-xs text-muted">{{ form.controls.description.value.length }}/500</p>
          </div>
        </div>

        <!-- Contact -->
        <div class="grid gap-5 sm:grid-cols-2">
          <div>
            <label for="contactEmail" class="mb-1.5 block text-[13px] font-medium text-secondary">
              Contact email <span class="text-error">*</span>
            </label>
            <input
              id="contactEmail"
              type="email"
              formControlName="contactEmail"
              placeholder="name@univ.tn"
              [class]="inputClass('contactEmail', 'h-11')"
              [attr.aria-invalid]="!!errorOf('contactEmail')"
            />
            @if (errorOf('contactEmail'); as message) {
              <p class="mt-1 text-xs text-error">{{ message }}</p>
            }
          </div>
          <div>
            <label for="contactPhone" class="mb-1.5 block text-[13px] font-medium text-secondary">
              Phone (optional)
            </label>
            <input
              id="contactPhone"
              type="tel"
              formControlName="contactPhone"
              placeholder="+216 20 123 456"
              [class]="inputClass('contactPhone', 'h-11')"
              [attr.aria-invalid]="!!errorOf('contactPhone')"
            />
            @if (errorOf('contactPhone'); as message) {
              <p class="mt-1 text-xs text-error">{{ message }}</p>
            }
          </div>
        </div>

        <!-- Delivery -->
        <div>
          <label for="deliveryMethod" class="mb-1.5 block text-[13px] font-medium text-secondary">
            How do you want to receive the result? <span class="text-error">*</span>
          </label>
          <select
            id="deliveryMethod"
            formControlName="deliveryMethod"
            [class]="inputClass('deliveryMethod', 'h-11')"
          >
            @for (method of deliveryMethods; track method) {
              <option [ngValue]="method">{{ method }}</option>
            }
          </select>
        </div>

        @if (needsAddress()) {
          <div>
            <label
              for="deliveryAddress"
              class="mb-1.5 block text-[13px] font-medium text-secondary"
            >
              Postal address <span class="text-error">*</span>
            </label>
            <input
              id="deliveryAddress"
              type="text"
              formControlName="deliveryAddress"
              placeholder="Street, city, postal code"
              [class]="inputClass('deliveryAddress', 'h-11')"
              [attr.aria-invalid]="!!errorOf('deliveryAddress')"
            />
            @if (errorOf('deliveryAddress'); as message) {
              <p class="mt-1 text-xs text-error">{{ message }}</p>
            }
          </div>
        }

        <!-- Certification -->
        <div>
          <label class="flex cursor-pointer items-start gap-3 text-sm">
            <input
              type="checkbox"
              formControlName="certified"
              class="mt-0.5 size-5 shrink-0 accent-primary"
            />
            <span>
              I certify that the information provided is accurate and that I have prepared the
              required documents. <span class="text-error">*</span>
            </span>
          </label>
          @if (errorOf('certified'); as message) {
            <p class="mt-1 text-xs text-error">{{ message }}</p>
          }
        </div>
      </div>

      @if (submitError()) {
        <p
          class="mt-5 rounded-lg bg-error/10 px-4 py-3 text-sm font-medium text-error"
          role="alert"
        >
          Your request could not be submitted. Make sure the API is running and try again.
        </p>
      }

      <div class="mt-6 flex flex-wrap justify-end gap-3 border-t border-border pt-5">
        <a
          routerLink="/requests"
          class="rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-primary transition hover:bg-background focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Cancel
        </a>
        <button
          type="submit"
          [disabled]="submitting()"
          class="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {{ submitting() ? 'Submitting...' : 'Submit request' }}
        </button>
      </div>
    </form>
  `,
})
export class RequestCreatePageComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly router = inject(Router);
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

  protected inputClass(field: FormField, extra: string): string {
    const state = this.errorOf(field)
      ? 'border-error focus:border-error'
      : 'border-border focus:border-primary';
    return `${FIELD_BASE} ${extra} ${state}`;
  }

  /** First error message of a field, shown only once the user has touched it. */
  protected errorOf(field: FormField): string | null {
    const control = this.form.controls[field];
    if (!control.touched || !control.errors) return null;

    const errors = control.errors;
    if (errors['required'] || errors['notBlank']) {
      return field === 'certified' ? 'You must certify this statement.' : 'This field is required.';
    }
    if (errors['minlength']) {
      const { requiredLength, actualLength } = errors['minlength'];
      return `At least ${requiredLength} characters (currently ${actualLength}).`;
    }
    if (errors['maxlength']) {
      return `At most ${errors['maxlength'].requiredLength} characters.`;
    }
    if (errors['email']) return 'Enter a valid email address.';
    if (errors['pattern']) return 'Enter a valid phone number (8 to 15 digits).';
    return 'This value is not valid.';
  }

  protected submit(): void {
    if (this.form.invalid) {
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

    this.requestApi.createRequest(payload).subscribe({
      next: (created) => {
        this.notifications.success(`Request ${created.reference} submitted successfully.`);
        this.router.navigate(['/requests', created.id], { queryParams: { created: 1 } });
      },
      error: () => {
        this.submitting.set(false);
        this.submitError.set(true);
        this.notifications.error('Your request could not be submitted.');
      },
    });
  }
}
