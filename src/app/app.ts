import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastContainerComponent } from './shared/components/toast-container.component';
import { Topbar } from './layout/topbar/topbar';
import { inject } from '@angular/core';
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
export class App {
  private readonly users = inject(CurrentUserService);
  private readonly events = inject(EventService);
  private readonly notifications = inject(NotificationService);
  ngOnInit(): void {
    this.users.getCurrentStudent().subscribe({ error: () => {} });
    this.notifications.load().subscribe({ error: () => {} });
    this.events.refreshMyEventIds().subscribe({ error: () => {} });
  }

  protected readonly title = 'projet-angular';
  protected readonly sidebarOpen = signal(false);

  toggleSidebar(): void {
    this.sidebarOpen.update((v) => !v);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }
}
