import { ButtonComponent } from '../../button/button.component';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { IconComponent } from '../../icon.component';
@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, IconComponent, ButtonComponent],
  templateUrl: './sidebar.component.html',
  host: { class: 'contents' },
})
export class SidebarComponent {
  @Input() open = false;
  @Output() close = new EventEmitter<void>();
  protected readonly navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
    { path: '/services', label: 'University Services', icon: 'Building2' },
    { path: '/checklist', label: 'Document Checklist', icon: 'ClipboardCheck' },
    { path: '/requests', label: 'My Requests', icon: 'FileText' },
    { path: '/campus-life', label: 'Campus Life', icon: 'CalendarDays' },
    { path: '/notifications', label: 'Notifications', icon: 'Bell' },
    { path: '/announcements', label: 'Announcements', icon: 'Megaphone' },
    { path: '/lost-found', label: 'Lost & Found', icon: 'Search' },
    { path: '/profile', label: 'My Profile', icon: 'UserRound' },
  ];
}
