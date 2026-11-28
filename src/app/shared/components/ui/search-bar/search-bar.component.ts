import { Component, EventEmitter, Output } from '@angular/core';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { LucideSearch } from '@lucide/angular';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [LucideSearch],
  styleUrl: './search-bar.component.css',
  templateUrl: './search-bar.component.html',
})
export class SearchBarComponent {
  @Output() readonly searchChange = new EventEmitter<string>();
  query = '';
  private readonly keys$ = new Subject<string>();

  constructor() {
    this.keys$
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((value) => this.searchChange.emit(value));
  }

  onInput(event: Event): void {
    this.query = (event.target as HTMLInputElement).value;
    this.keys$.next(this.query);
  }
}