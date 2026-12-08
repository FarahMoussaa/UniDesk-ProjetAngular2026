import { ButtonComponent } from './button/button.component';
import { NgClass } from '@angular/common';
import { Component, inject } from '@angular/core';

import { ToastService, ToastKind } from '../../core/services/toast.service';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-toast-container',
  imports: [NgClass, IconComponent, ButtonComponent],
  template: `
    <div
      class="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
      aria-live="polite"
    >
      @for (toast of notifications.toasts(); track toast.id) {
        <div
          class="pointer-events-auto flex items-start gap-3 rounded-lg border bg-surface p-3 shadow-md"
          [ngClass]="borderClass[toast.kind]"
          role="status"
        >
          <span [ngClass]="iconClass[toast.kind]">
            <app-icon [name]="iconName[toast.kind]" [size]="20" />
          </span>
          <p class="flex-1 text-sm">{{ toast.message }}</p>
          <button
            appButton
            variant="content"
            type="button"
            class="rounded p-0.5 text-muted hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Dismiss"
            (click)="notifications.dismiss(toast.id)"
          >
            <app-icon name="X" [size]="16" />
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastContainerComponent {
  protected readonly notifications = inject(ToastService);

  protected readonly borderClass: Record<ToastKind, string> = {
    success: 'border-success/40',
    error: 'border-error/40',
    info: 'border-info/40',
  };
  protected readonly iconClass: Record<ToastKind, string> = {
    success: 'text-success',
    error: 'text-error',
    info: 'text-info',
  };
  protected readonly iconName: Record<ToastKind, string> = {
    success: 'CircleCheck',
    error: 'CircleAlert',
    info: 'Bell',
  };
}
