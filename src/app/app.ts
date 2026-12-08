import { ToastService } from './core/services/toast.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef, Component, signal, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastContainerComponent } from './shared/components/toast-container.component';
import { Topbar } from './layout/topbar/topbar';

import { CurrentUserService } from './core/services/current-user.service';
import { EventService } from './core/services/event.service';
import { NotificationService } from './core/services/notification.service';
import { SidebarComponent } from './shared/components/layout/sidebar/sidebar.component';

@Component({
  imports: [RouterOutlet, SidebarComponent, Topbar, ToastContainerComponent],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly users = inject(CurrentUserService);
  private readonly events = inject(EventService);
  private readonly notifications = inject(NotificationService);
  ngOnInit(): void {
    this.users
      .getCurrentStudent()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ error: () => this.toast.error('Unable to load your profile. Please refresh.') });
    this.notifications
      .load()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: () => this.toast.error('Unable to load notifications. Please refresh.'),
      });
    this.events
      .refreshMyEventIds()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: () => this.toast.error('Unable to load your event registrations. Please refresh.'),
      });
  }

  protected readonly sidebarOpen = signal(false);

  toggleSidebar(): void {
    this.sidebarOpen.update((v) => !v);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }
}
