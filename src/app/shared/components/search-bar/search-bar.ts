import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { LucideAngularModule, Search, X } from 'lucide-angular';
import { Subscription, debounceTime, distinctUntilChanged } from 'rxjs';

/**
 * Barre de recherche réutilisable (composant "enfant").
 * Communication enfant -> parent : @Output() search émet le texte saisi.
 * debounceTime(300) attend 300 ms sans frappe avant d'émettre.
 */
@Component({
  selector: 'app-search-bar',
  imports: [ReactiveFormsModule, LucideAngularModule],
  host: { class: 'block w-full' },
  template: `
    <div class="relative w-full">
      <lucide-icon
        [img]="icons.Search"
        [size]="18"
        class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-blue"
      />
      <input
        type="search"
        [formControl]="control"
        [placeholder]="placeholder"
        [attr.aria-label]="placeholder"
        class="form-input !pl-11 pr-9"
      />
      @if (control.value) {
        <button
          type="button"
          (click)="control.setValue('')"
          aria-label="Clear search"
          class="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-blue hover:bg-page cursor-pointer"
        >
          <lucide-icon [img]="icons.X" [size]="16" />
        </button>
      }
    </div>
  `,
})
export class SearchBar implements OnInit, OnDestroy {
  @Input() placeholder = 'Search...';
  @Output() searchChange = new EventEmitter<string>();
  @Output() search = new EventEmitter<string>();

  readonly icons = { Search, X };
  readonly control = new FormControl('', { nonNullable: true });
  private sub?: Subscription;

  ngOnInit(): void {
    this.sub = this.control.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((value) => {
        this.search.emit(value);
        this.searchChange.emit(value);
      });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe(); // évite les fuites mémoire
  }
}
