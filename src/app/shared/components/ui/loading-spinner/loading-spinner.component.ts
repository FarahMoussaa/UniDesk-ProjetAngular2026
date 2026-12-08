import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [],
  styleUrl: './loading-spinner.component.css',
  templateUrl: './loading-spinner.component.html',
})
export class LoadingSpinnerComponent {
  @Input() variant: 'spinner' | 'cards' | 'rows' = 'spinner';
  @Input() count = 4;
  get placeholders(): number[] {
    return Array.from({ length: Math.max(1, Math.min(12, this.count)) }, (_, i) => i);
  }
  @Input() label = 'Loading…';
  @Input() size = 24;
  @Input() loading = true;
}
