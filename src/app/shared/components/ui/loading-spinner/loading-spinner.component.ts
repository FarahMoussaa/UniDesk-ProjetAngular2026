import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [],
  styleUrl: './loading-spinner.component.css',
  templateUrl: './loading-spinner.component.html',
})
export class LoadingSpinnerComponent {
  @Input() label = 'Loading…';
  @Input() size = 24;
  @Input() loading = true;
}
