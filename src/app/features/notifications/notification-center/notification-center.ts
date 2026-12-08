import { ToastService } from '../../../core/services/toast.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FilterChipComponent } from '../../../shared/components/filter-chip/filter-chip.component';
import { CardComponent } from '../../../shared/components/card/card.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { IconComponent } from '../../../shared/components/icon.component';
import { DestroyRef, Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AppNotification, NotificationType } from '../../../core/models/notification.model';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmDialogComponent } from '../../../shared/components/ui/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../shared/components/ui/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../shared/components/ui/loading-spinner/loading-spinner.component';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { NotificationItem } from '../notification-item/notification-item';

type Filter = 'all' | 'unread' | NotificationType;

/**
 * Centre de notifications. Il lit les données du NotificationService partagé :
 * toute action ici (lire, supprimer) met aussi à jour le badge de la Topbar.
 */
@Component({
  selector: 'app-notification-center',
  imports: [
    PageHeaderComponent,
    NotificationItem,
    EmptyStateComponent,
    LoadingSpinnerComponent,
    ConfirmDialogComponent,
    IconComponent,
    ButtonComponent,
    CardComponent,
    FilterChipComponent,
  ],
  templateUrl: './notification-center.html',
})
export class NotificationCenter implements OnInit {
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  readonly service = inject(NotificationService);
  private readonly router = inject(Router);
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
    this.service
      .load()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.loading.set(false),
        error: () => {
          this.error.set(true);
          this.loading.set(false);
        },
      });
  }

  /** Clic sur une notification : on la marque lue puis on navigue vers son lien. */
  onOpen(notification: AppNotification): void {
    this.service
      .markAsRead(notification)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          if (notification.link) this.router.navigateByUrl(notification.link);
        },
        error: () => this.toast.error(),
      });
  }

  onMarkRead(notification: AppNotification): void {
    this.service
      .markAsRead(notification)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ error: () => this.toast.error() });
  }

  markAll(): void {
    this.service
      .markAllAsRead()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ error: () => this.toast.error() });
  }

  confirmDelete(): void {
    const n = this.toDelete();
    if (!n) return;
    this.service
      .delete(n)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ next: () => this.toDelete.set(null), error: () => this.toast.error() });
  }
}
