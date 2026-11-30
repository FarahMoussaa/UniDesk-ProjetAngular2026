import { Component, Input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

@Component({
  selector: 'app-statistics-card',
  standalone: true,
  imports: [LucideDynamicIcon],
  styleUrl: './statistics-card.component.css',
  templateUrl: './statistics-card.component.html',
})
export class StatisticsCardComponent {
  @Input() value = '0';
  @Input() label = '';
  @Input() icon = '';
}
