import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [],
  styleUrl: './confirm-dialog.component.css',
  templateUrl: './confirm-dialog.component.html',
})
export class ConfirmDialogComponent {
  @Input() set open(value: boolean) {
    this.visible = value;
  }
  @Output('confirm') readonly confirmEvent = new EventEmitter<void>();
  @Output('cancel') readonly cancelEvent = new EventEmitter<void>();
  @Input() title = 'Confirm';
  @Input() message = '';
  @Input() confirmLabel = 'Confirm';
  @Input() cancelLabel = 'Cancel';
  @Input() visible = false;

  @Output() readonly confirmed = new EventEmitter<void>();
  @Output() readonly cancelled = new EventEmitter<void>();

  confirm(): void {
    this.confirmEvent.emit();
    this.confirmed.emit();
  }

  cancel(): void {
    this.cancelEvent.emit();
    this.cancelled.emit();
  }
}
