import { CommonModule, NgClass, TitleCasePipe } from '@angular/common';
import { Component, Input } from '@angular/core';

export type BadgeVariant =
  | 'active'
  | 'recovered'
  | 'closed'
  | 'lost'
  | 'found'
  | 'submitted'
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'completed'
  | 'info';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule, NgClass, TitleCasePipe],
  styleUrl: './status-badge.component.css',
  templateUrl: './status-badge.component.html',
})
export class StatusBadgeComponent {
  @Input() status: BadgeVariant = 'active';
}