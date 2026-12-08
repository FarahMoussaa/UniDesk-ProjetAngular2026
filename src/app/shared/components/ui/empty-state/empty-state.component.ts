import { IconComponent } from '../../icon.component';
import { Component, Input } from '@angular/core';
@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [IconComponent],
  styleUrl: './empty-state.component.css',
  templateUrl: './empty-state.component.html',
})
export class EmptyStateComponent {
  @Input() variant: 'empty' | 'error' = 'empty';
  @Input() icon?: string;
  @Input() title = 'No results found';
  @Input() message = '';
}
