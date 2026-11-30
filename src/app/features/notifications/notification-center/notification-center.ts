import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { BellOff, CheckCheck, LucideAngularModule } from 'lucide-angular';
import { AppNotification, NotificationType } from '../../../core/models/notification.model';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmDialog } from '../../../shared/components/confirm-dialog/confirm-dialog';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { LoadingSpinner } from '../../../shared/components/loading-spinner/loading-spinner';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { NotificationItem } from '../notification-item/notification-item';

type Filter = 'all' | 'unread' | NotificationType;

/**
 * Centre de notifications. Il lit les données du NotificationService partagé :
 * toute action ici (lire, supprimer) met aussi à jour le badge de la Topbar.
 */
@Component({
  selector: 'app-notification-center',
  imports: [
    LucideAngularModule,
    PageHeader,
    NotificationItem,
    EmptyState,
    LoadingSpinner,
    ConfirmDialog,
  ],
  templateUrl: './notification-center.html',
})
export class NotificationCenter implements OnInit {
  readonly service = inject(NotificationService);
  private readonly router = inject(Router);

  readonly icons = { BellOff, CheckCheck };
  readonly filters: { value: Filter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'unread', label: 'Unread' },
    { value: 'event', label: 'Events' },
    { value: 'announcement', label: 'Announcements' },
    { value: 'request', label: 'Requests' },
  ];

  readonly filter = signal<Filter>('all');
  readonly loading = signal(true);
  readonly error = signal(false);
  readonly toDelete = signal<AppNotification | null>(null);

  readonly visible = computed(() => {
    const f = this.filter();
    return this.service.notifications().filter((n) => {
      if (f === 'all') return true;
      if (f === 'unread') return !n.isRead;
      return n.type === f;
    });
  });

  ngOnInit(): void {
    this.reload();
  }

  reload(): void {
    this.loading.set(true);
    this.error.set(false);
    this.service.load().subscribe({
      next: () => this.loading.set(false),
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }

  /** Clic sur une notification : on la marque lue puis on navigue vers son lien. */
  onOpen(notification: AppNotification): void {
    this.service.markAsRead(notification).subscribe(() => {
      if (notification.link) this.router.navigateByUrl(notification.link);
    });
  }

  onMarkRead(notification: AppNotification): void {
    this.service.markAsRead(notification).subscribe();
  }

  markAll(): void {
    this.service.markAllAsRead().subscribe();
  }

  confirmDelete(): void {
    const n = this.toDelete();
    if (!n) return;
    this.service.delete(n).subscribe(() => this.toDelete.set(null));
  }
}
