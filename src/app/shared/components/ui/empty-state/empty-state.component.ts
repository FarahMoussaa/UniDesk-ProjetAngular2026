import { Component, Input } from '@angular/core';
import { LucideSearch } from '@lucide/angular';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [LucideSearch],
  styleUrl: './empty-state.component.css',
  templateUrl: './empty-state.component.html',
})
export class EmptyStateComponent {
  @Input() title = 'No results found';
  @Input() message = '';
}