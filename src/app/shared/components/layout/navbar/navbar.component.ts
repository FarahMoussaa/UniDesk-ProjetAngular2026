import { RouterLink } from '@angular/router';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { LucideBell, LucideMenu, LucideUserRound } from '@lucide/angular';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, LucideBell, LucideMenu, LucideUserRound],
  styleUrl: './navbar.component.css',
  templateUrl: './navbar.component.html',
})
export class NavbarComponent {
  @Input() pageTitle = '';
  @Output() readonly menuToggle = new EventEmitter<void>();
}
