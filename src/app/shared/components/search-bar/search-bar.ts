import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icon.component';
import { InputDirective } from '../../directives/input.directive';
@Component({
  selector: 'app-search-bar',
  imports: [ReactiveFormsModule, ButtonComponent, IconComponent, InputDirective],
  host: { class: 'block w-full' },
  template: `<div class="relative w-full">
    <app-icon
      name="Search"
      [size]="18"
      class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secondary"
    /><input
      appInput
      type="search"
      [id]="inputId || null"
      [formControl]="control"
      [placeholder]="placeholder"
      [attr.aria-label]="placeholder"
      class="!pl-11 !pr-12"
      (input)="changed()"
    />
    @if (control.value) {
      <button
        appButton
        variant="ghost"
        size="icon"
        class="absolute right-1 top-1/2 -translate-y-1/2"
        aria-label="Clear search"
        (click)="clear()"
      >
        <app-icon name="X" [size]="16" />
      </button>
    }
  </div>`,
})
export class SearchBarComponent implements OnDestroy {
  @Input() placeholder = 'Search...';
  @Input() inputId = '';
  @Input() debounce = 300;
  @Input() set value(value: string) {
    if (value !== this.control.value) this.control.setValue(value, { emitEvent: false });
  }
  @Output() readonly searchChange = new EventEmitter<string>();
  readonly control = new FormControl('', { nonNullable: true });
  private timer?: ReturnType<typeof setTimeout>;
  changed(): void {
    clearTimeout(this.timer);
    const value = this.control.value;
    if (this.debounce <= 0) this.searchChange.emit(value);
    else this.timer = setTimeout(() => this.searchChange.emit(value), this.debounce);
  }
  clear(): void {
    this.control.setValue('');
    this.changed();
  }
  ngOnDestroy(): void {
    clearTimeout(this.timer);
  }
}
