import { CardComponent } from '../../../../shared/components/card/card.component';
import { FormFieldComponent } from '../../../../shared/components/form-field/form-field.component';
import { InputDirective } from '../../../../shared/directives/input.directive';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { DateInputComponent } from '../../../../shared/components/date-input/date-input.component';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  LostFoundFilters,
  ITEM_CATEGORIES,
  PUBLICATION_TYPES,
  PUBLICATION_STATUSES,
} from '../../models/lost-found-item.model';

@Component({
  selector: 'app-item-filters',
  standalone: true,
  imports: [
    CardComponent,
    DateInputComponent,
    CommonModule,
    FormsModule,
    ButtonComponent,
    InputDirective,
    FormFieldComponent,
  ],
  styleUrl: './item-filters.component.css',
  templateUrl: './item-filters.component.html',
})
export class ItemFiltersComponent {
  @Input() filters: LostFoundFilters = {};
  @Output() readonly filtersChange = new EventEmitter<LostFoundFilters>();

  readonly categories = ITEM_CATEGORIES;
  readonly types = PUBLICATION_TYPES;
  readonly statuses = PUBLICATION_STATUSES;
  readonly sorts = [
    { value: 'date-desc', label: 'Newest first' },
    { value: 'date-asc', label: 'Oldest first' },
    { value: 'title-asc', label: 'Title (A–Z)' },
  ];

  updateFilter<K extends keyof LostFoundFilters>(field: K, value: LostFoundFilters[K]): void {
    this.filters = { ...this.filters, [field]: value || undefined };
    this.emitChange();
  }

  emitChange(): void {
    this.filtersChange.emit({ ...this.filters });
  }

  clearDate(field: 'dateFrom' | 'dateTo'): void {
    this.filters = { ...this.filters, [field]: undefined };
    this.emitChange();
  }

  clearDateRange(): void {
    this.filters = { ...this.filters, dateFrom: undefined, dateTo: undefined };
    this.emitChange();
  }
}
