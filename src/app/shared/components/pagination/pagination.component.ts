import { ButtonComponent } from '../button/button.component';
import { Component, computed, input, output } from '@angular/core';
@Component({
  imports: [ButtonComponent],
  selector: 'app-pagination',
  template: ` @if (total() > 0) {
    <nav class="pagination" [attr.aria-label]="label()">
      <p class="text-sm text-secondary" aria-live="polite">
        Showing {{ start() }}–{{ end() }} of {{ total() }}
      </p>
      <div class="flex flex-wrap items-center gap-2">
        <button
          appButton
          variant="secondary"
          type="button"
          [disabled]="current() === 1"
          (click)="pageChange.emit(current() - 1)"
          aria-label="Previous page"
        >
          Previous</button
        ><span class="text-sm px-2">Page {{ current() }} of {{ pages() }}</span
        ><button
          appButton
          variant="secondary"
          type="button"
          [disabled]="current() === pages()"
          (click)="pageChange.emit(current() + 1)"
          aria-label="Next page"
        >
          Next
        </button>
      </div>
    </nav>
  }`,
  styles: [
    `
      .pagination {
        display: flex;
        flex-wrap: wrap;
        gap: 16px;
        align-items: center;
        justify-content: space-between;
        margin-top: 24px;
        padding-top: 20px;
        border-top: 1px solid var(--color-border);
      }
    `,
  ],
})
export class PaginationComponent {
  readonly total = input.required<number>();
  readonly page = input(1);
  readonly pageSize = input(6);
  readonly label = input('Pagination');
  readonly pageChange = output<number>();
  readonly pages = computed(() =>
    Math.max(1, Math.ceil(this.total() / Math.max(1, this.pageSize()))),
  );
  readonly current = computed(() => Math.min(this.pages(), Math.max(1, this.page())));
  readonly start = computed(() => (this.total() ? (this.current() - 1) * this.pageSize() + 1 : 0));
  readonly end = computed(() => Math.min(this.current() * this.pageSize(), this.total()));
}
