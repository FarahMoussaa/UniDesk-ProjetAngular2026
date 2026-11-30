import { Component, Input } from '@angular/core';
import { LucideAngularModule, type LucideIconData } from 'lucide-angular';
import { LucideSearch } from '@lucide/angular';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [LucideSearch, LucideAngularModule],
  styleUrl: './empty-state.component.css',
  templateUrl: './empty-state.component.html',
})
export class EmptyStateComponent {
  @Input() variant: 'empty' | 'error' = 'empty';
  @Input() icon?: LucideIconData;
  @Input() title = 'No results found';
  @Input() message = '';
}
