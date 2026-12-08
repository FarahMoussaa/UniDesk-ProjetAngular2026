import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ModalDialogComponent } from '../../modal-dialog/modal-dialog.component';
import { ButtonComponent } from '../../button/button.component';
@Component({
  selector: 'app-confirm-dialog',
  imports: [ModalDialogComponent, ButtonComponent],
  template: `@if (open) {
    <app-modal-dialog [title]="title" size="sm" [busy]="busy" (closed)="cancel()"
      ><p class="text-sm text-secondary">{{ message }}</p>
      <div class="mt-6 flex flex-wrap justify-end gap-3">
        <button appButton variant="secondary" [disabled]="busy" (click)="cancel()">
          {{ cancelLabel }}</button><button
          appButton
          variant="danger"
          [loading]="busy"
          (click)="confirm()"
        >
          {{ confirmLabel }}
        </button>
      </div></app-modal-dialog
    >
  }`,
})
export class ConfirmDialogComponent {
  @Input() open = false;
  @Input() title = 'Confirm';
  @Input() message = '';
  @Input() busy = false;
  @Input() confirmLabel = 'Confirm';
  @Input() cancelLabel = 'Cancel';
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
  confirm(): void {
    if (!this.busy) this.confirmed.emit();
  }
  cancel(): void {
    if (!this.busy) this.cancelled.emit();
  }
}
