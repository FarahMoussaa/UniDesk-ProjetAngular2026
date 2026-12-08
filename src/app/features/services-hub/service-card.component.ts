import { CardActionsComponent } from '../../shared/components/card/card-actions.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { FavoriteButtonComponent } from '../../shared/components/favorite-button/favorite-button.component';
import { MetadataItemComponent } from '../../shared/components/metadata/metadata-item.component';
import { CardHeaderComponent } from '../../shared/components/card/card-header.component';
import { CardBodyComponent } from '../../shared/components/card/card-body.component';
import { StatusTonePipe } from '../../shared/pipes/status-tone.pipe';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { CardComponent } from '../../shared/components/card/card.component';
import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { UniversityService } from '../../core/models/service.model';
import { FavoritesService } from '../../core/services/favorites.service';
import { IconComponent } from '../../shared/components/icon.component';
import { HighlightDirective } from '../../shared/directives/highlight.directive';
import { OpenStatusPipe } from '../../shared/pipes/open-status.pipe';

@Component({
  selector: 'app-service-card',
  imports: [
    CardComponent,
    RouterLink,
    HighlightDirective,
    OpenStatusPipe,
    IconComponent,
    ButtonComponent,
    StatusTonePipe,
    CardBodyComponent,
    CardHeaderComponent,
    MetadataItemComponent,
    FavoriteButtonComponent,
    StatusBadgeComponent,
    CardActionsComponent,
  ],
  templateUrl: './service-card.component.html',
})
export class ServiceCardComponent {
  protected readonly favorites = inject(FavoritesService);

  readonly service = input.required<UniversityService>();
  readonly term = input('');
}
