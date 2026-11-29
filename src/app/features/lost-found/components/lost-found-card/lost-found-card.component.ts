import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DatePipe } from '@angular/common';
import {
  LucideImage,
  LucideMapPin,
  LucideTag,
  LucideClock,
  LucidePencil,
  LucideCheck,
  LucideTrash2,
  LucideArrowUpRight,
} from '@lucide/angular';
import { HighlightRecentDirective } from '../../../../shared/directives/highlight-recent.directive';
import { StatusBadgeComponent } from '../../../../shared/components/ui/status-badge/status-badge.component';
import { LostFoundItem, PUBLICATION_TYPES } from '../../models/lost-found-item.model';

@Component({
  selector: 'app-lost-found-card',
  standalone: true,
  imports: [
    DatePipe,
    LucidePencil,
    LucideCheck,
    LucideTrash2,
    LucideArrowUpRight,
    LucideImage,
    LucideMapPin,
    LucideTag,
    LucideClock,
    HighlightRecentDirective,
    StatusBadgeComponent,
  ],
  styleUrl: './lost-found-card.component.css',
  templateUrl: './lost-found-card.component.html',
})
export class LostFoundCardComponent {
  imageFailed = false;
  @Input() item!: LostFoundItem;
  @Input() manageable = false;
  @Input() busy = false;
  @Output() readonly edit = new EventEmitter<string>();
  @Output() readonly recover = new EventEmitter<LostFoundItem>();
  @Output() readonly remove = new EventEmitter<LostFoundItem>();
  @Output() readonly view = new EventEmitter<string>();

  readonly publicationTypes = PUBLICATION_TYPES;

  onView(): void {
    this.view.emit(this.item.id);
  }

  typeLabel(type: string): string {
    const found = this.publicationTypes.find((t) => t.value === type);
    return found ? found.label : type;
  }
}
