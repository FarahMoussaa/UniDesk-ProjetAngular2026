import { Component, Input } from '@angular/core';
@Component({
  selector: 'app-page-header',
  template: `<header
    class="mb-6 flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between"
  >
    <div>
      <h1 class="text-3xl font-bold text-primary">{{ title }}</h1>
      @if (description || subtitle) {
        <p class="mt-2 text-sm text-secondary">{{ description || subtitle }}</p>
      }
    </div>
    <div class="flex flex-wrap gap-3"><ng-content /></div>
  </header>`,
})
export class PageHeaderComponent {
  @Input() title = '';
  @Input() description = '';
  @Input() subtitle = '';
}
