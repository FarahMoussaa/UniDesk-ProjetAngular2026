import { ButtonComponent } from '../button/button.component';
import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  input,
  output,
} from '@angular/core';
@Component({
  imports: [ButtonComponent],
  selector: 'app-modal-dialog',
  template: `<dialog
    #dialog
    class="form-modal"
    [class.modal-compact]="size() === 'sm'"
    [attr.aria-labelledby]="headingId"
    aria-modal="true"
    (cancel)="cancel($event)"
    (click)="backdrop($event)"
  >
    <header class="modal-heading">
      <div>
        <p class="text-xs uppercase tracking-widest text-secondary font-semibold">UniDesk</p>
        <h2 [id]="headingId" class="text-xl font-semibold text-primary mt-1">{{ title() }}</h2>
      </div>
      <button
        appButton
        variant="ghost"
        size="icon"
        icon="X"
        type="button"
        class="close-button"
        aria-label="Close dialog"
        [disabled]="busy()"
        (click)="requestClose()"
      >
        ×
      </button>
    </header>
    <div class="modal-content"><ng-content /></div>
  </dialog>`,
  styles: [
    `
      .form-modal {
        position: fixed;
        inset: 0;
        margin: auto;
        width: min(880px, calc(100vw - 32px));
        max-height: 90dvh;
        padding: 0;
        border: 1px solid var(--color-border);
        border-radius: 18px;
        background: var(--color-surface);
        color: var(--color-text);
        box-shadow: 0 24px 80px #063d6033;
        overflow: auto;
      }
      .form-modal.modal-compact {
        width: min(480px, calc(100vw - 32px));
      }
      .form-modal::backdrop {
        background: #102e45a6;
        backdrop-filter: blur(3px);
      }
      .modal-heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 24px;
        padding: 20px 24px;
        border-bottom: 1px solid var(--color-border);
        position: sticky;
        top: 0;
        background: var(--color-surface);
        z-index: 2;
      }
      .modal-content {
        padding: 24px;
      }
      @media (max-width: 600px) {
        .modal-heading,
        .modal-content {
          padding: 16px;
        }
        .form-modal {
          width: calc(100vw - 16px);
          max-height: 94dvh;
        }
      }
    `,
  ],
})
export class ModalDialogComponent implements AfterViewInit, OnDestroy {
  private static nextId = 0;
  readonly headingId = 'form-dialog-' + ++ModalDialogComponent.nextId;
  readonly size = input<'sm' | 'lg'>('lg');
  readonly title = input.required<string>();
  readonly busy = input(false);
  readonly closed = output<void>();
  @ViewChild('dialog', { static: true }) dialog!: ElementRef<HTMLDialogElement>;
  private previousFocus: HTMLElement | null = null;
  private previousOverflow = '';
  ngAfterViewInit(): void {
    const el = this.dialog.nativeElement;
    this.previousFocus = document.activeElement as HTMLElement;
    this.previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (typeof el.showModal === 'function') el.showModal();
    else el.setAttribute('open', '');
  }
  requestClose(): void {
    if (!this.busy()) this.closed.emit();
  }
  cancel(event: Event): void {
    event.preventDefault();
    this.requestClose();
  }
  backdrop(event: MouseEvent): void {
    if (event.target !== this.dialog.nativeElement) return;
    const rect = this.dialog.nativeElement.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      this.requestClose();
  }
  ngOnDestroy(): void {
    const el = this.dialog.nativeElement;
    if (typeof el.close === 'function' && el.open) el.close();
    document.body.style.overflow = this.previousOverflow;
    if (this.previousFocus?.isConnected) this.previousFocus.focus();
  }
}
