import { ButtonComponent } from '../../shared/components/button/button.component';
import { IconComponent } from '../../shared/components/icon.component';
import { Component, EventEmitter, Output, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrentUserService } from '../../core/services/current-user.service';
import { studentFullName } from '../../core/models/student.model';
import { NotificationService } from '../../core/services/notification.service';

/** Topbar blanche (68 px) : menu mobile, cloche de notifications, étudiant connecté. */
@Component({
  selector: 'app-topbar',
  host: { class: 'sticky top-0 z-20 block' },
  imports: [RouterLink, IconComponent, ButtonComponent],
  template: `
    <header
      class="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-line bg-white px-4 sm:px-6"
    >
      <button
        appButton
        variant="ghost"
        size="icon"
        type="button"
        class="rounded-lg p-2 text-navy hover:bg-page md:hidden cursor-pointer"
        (click)="menuClick.emit()"
        aria-label="Open menu"
      >
        <app-icon name="Menu" [size]="22" />
      </button>
      <p class="hidden text-sm text-slate-blue sm:block">
        Hello, <span class="font-semibold text-ink">{{ user()?.firstName || 'student' }}</span>
      </p>

      <div class="flex items-center gap-3">
        <a
          routerLink="/notifications"
          class="relative rounded-lg p-2 text-navy hover:bg-page"
          aria-label="Notifications"
        >
          <app-icon name="Bell" [size]="20" />
          <!-- Le compteur vient du service partagé NotificationService -->
          @if (notificationService.unreadCount() > 0) {
            <span
              class="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-fresh px-1 text-[11px] font-bold text-navy"
            >
              {{ notificationService.unreadCount() }}
            </span>
          }
        </a>
        <a
          routerLink="/profile"
          aria-label="My profile"
          class="flex items-center gap-2 rounded-lg p-1 hover:bg-page"
        >
          <span
            class="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-sm font-semibold text-white"
          >
            {{ initials() }}
          </span>
          <div class="hidden leading-tight md:block">
            <p class="text-sm font-semibold text-ink">{{ fullName() }}</p>
            <p class="text-xs text-slate-blue">
              {{ user()?.academicLevel }} · {{ user()?.studentId }}
            </p>
          </div>
        </a>
      </div>
    </header>
  `,
})
export class Topbar {
  @Output() menuClick = new EventEmitter<void>();

  readonly notificationService = inject(NotificationService);
  private readonly users = inject(CurrentUserService);
  readonly user = this.users.student;
  fullName(): string {
    const student = this.user();
    return student ? studentFullName(student) : 'Student';
  }
  initials(): string {
    const student = this.user();
    return student ? (student.firstName[0] + student.lastName[0]).toUpperCase() : 'U';
  }
}
