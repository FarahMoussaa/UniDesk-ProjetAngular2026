import { NgClass } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import {
  CalendarDays,
  Check,
  FileText,
  LucideAngularModule,
  LucideIconData,
  Megaphone,
  Trash2,
} from 'lucide-angular';
import { AppNotification, NotificationType } from '../../../core/models/notification.model';
import { TimeAgoPipe } from '../../../shared/pipes/time-ago.pipe';

/** Une ligne du centre de notifications (enfant de NotificationCenter). */
@Component({
  selector: 'app-notification-item',
  imports: [NgClass, LucideAngularModule, TimeAgoPipe],
  template: `
    <li
      class="flex gap-4 p-4 transition hover:bg-page"
      [ngClass]="{ 'bg-navy/[0.03]': !notification.isRead }"
    >
      <span
        class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
        [ngClass]="typeConfig[notification.type].style"
      >
        <lucide-icon [img]="typeConfig[notification.type].icon" [size]="18" />
      </span>

      <button
        type="button"
        class="flex-1 text-left cursor-pointer"
        (click)="open.emit(notification)"
      >
        <p
          class="flex items-center gap-2 text-sm text-ink"
          [class.font-semibold]="!notification.isRead"
        >
          {{ notification.title }}
          @if (!notification.isRead) {
            <span class="h-2 w-2 rounded-full bg-fresh" aria-label="Unread"></span>
          }
        </p>
        <p class="mt-0.5 text-sm text-slate-blue">{{ notification.message }}</p>
        <p class="mt-1 text-xs text-slate-blue/80">
          {{ typeConfig[notification.type].label }} · {{ notification.createdAt | timeAgo }}
        </p>
      </button>

      <div class="flex shrink-0 items-start gap-1">
        @if (!notification.isRead) {
          <button
            type="button"
            (click)="markRead.emit(notification)"
            title="Mark as read"
            class="rounded-lg p-2 text-slate-blue hover:bg-white hover:text-navy cursor-pointer"
            aria-label="Mark as read"
          >
            <lucide-icon [img]="icons.Check" [size]="16" />
          </button>
        }
        <button
          type="button"
          (click)="remove.emit(notification)"
          title="Delete"
          class="rounded-lg p-2 text-slate-blue hover:bg-white hover:text-red-600 cursor-pointer"
          aria-label="Delete"
        >
          <lucide-icon [img]="icons.Trash2" [size]="16" />
        </button>
      </div>
    </li>
  `,
})
export class NotificationItem {
  @Input({ required: true }) notification!: AppNotification;
  @Output() open = new EventEmitter<AppNotification>();
  @Output() markRead = new EventEmitter<AppNotification>();
  @Output() remove = new EventEmitter<AppNotification>();

  readonly icons = { Check, Trash2 };
  readonly typeConfig: Record<
    NotificationType,
    { label: string; icon: LucideIconData; style: string }
  > = {
    event: { label: 'Event', icon: CalendarDays, style: 'bg-fresh/15 text-[#5d7320]' },
    announcement: { label: 'Announcement', icon: Megaphone, style: 'bg-navy/10 text-navy' },
    request: {
      label: 'Administrative request',
      icon: FileText,
      style: 'bg-amber-50 text-amber-700',
    },
  };
}
