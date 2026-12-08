import { MetadataItemComponent } from '../../../../shared/components/metadata/metadata-item.component';
import { CardMediaComponent } from '../../../../shared/components/card/card-media.component';
import { CardActionsComponent } from '../../../../shared/components/card/card-actions.component';
import { CardBodyComponent } from '../../../../shared/components/card/card-body.component';
import { StatusTonePipe } from '../../../../shared/pipes/status-tone.pipe';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { IconComponent } from '../../../../shared/components/icon.component';
import { CardComponent } from '../../../../shared/components/card/card.component';
import { AppDatePipe } from '../../../../shared/pipes/app-date.pipe';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { HighlightRecentDirective } from '../../../../shared/directives/highlight-recent.directive';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge.component';
import { LostFoundItem, PUBLICATION_TYPES } from '../../models/lost-found-item.model';

@Component({
  selector: 'app-lost-found-card',
  standalone: true,
  imports: [
    CardComponent,
    AppDatePipe,
    HighlightRecentDirective,
    StatusBadgeComponent,
    IconComponent,
    ButtonComponent,
    StatusTonePipe,
    CardBodyComponent,
    CardActionsComponent,
    CardMediaComponent,
    MetadataItemComponent,
  ],
  styleUrl: './lost-found-card.component.css',
  templateUrl: './lost-found-card.component.html',
})
export class LostFoundCardComponent {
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
