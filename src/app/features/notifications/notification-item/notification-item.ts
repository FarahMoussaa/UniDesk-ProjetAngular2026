import { ButtonComponent } from '../../../shared/components/button/button.component';
import { IconComponent } from '../../../shared/components/icon.component';
import { NgClass } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AppNotification, NotificationType } from '../../../core/models/notification.model';
import { AppDatePipe } from '../../../shared/pipes/app-date.pipe';

/** Une ligne du centre de notifications (enfant de NotificationCenter). */
@Component({
  selector: 'app-notification-item',
  imports: [NgClass, AppDatePipe, IconComponent, ButtonComponent],
  templateUrl: './notification-item.html',
})
export class NotificationItem {
  @Input({ required: true }) notification!: AppNotification;
  @Output() open = new EventEmitter<AppNotification>();
  @Output() markRead = new EventEmitter<AppNotification>();
  @Output() remove = new EventEmitter<AppNotification>();
  readonly typeConfig: Record<NotificationType, { label: string; icon: string; style: string }> = {
    event: { label: 'Event', icon: 'CalendarDays', style: 'bg-fresh/15 text-[#5d7320]' },
    announcement: { label: 'Announcement', icon: 'Megaphone', style: 'bg-navy/10 text-navy' },
    request: {
      label: 'Administrative request',
      icon: 'FileText',
      style: 'bg-amber-50 text-amber-700',
    },
  };
}
