import { StatusBadgeComponent } from '../../../shared/components/status-badge.component';
import { StatusTonePipe } from '../../../shared/pipes/status-tone.pipe';
import { CardHeaderComponent } from '../../../shared/components/card/card-header.component';
import { CardActionsComponent } from '../../../shared/components/card/card-actions.component';
import { ProgressBarComponent } from '../../../shared/components/progress-bar.component';
import { FavoriteButtonComponent } from '../../../shared/components/favorite-button/favorite-button.component';
import { MetadataItemComponent } from '../../../shared/components/metadata/metadata-item.component';
import { CardBodyComponent } from '../../../shared/components/card/card-body.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { IconComponent } from '../../../shared/components/icon.component';
import { CardComponent } from '../../../shared/components/card/card.component';
import { AppDatePipe } from '../../../shared/pipes/app-date.pipe';

import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CampusEvent, remainingSeats } from '../../../core/models/event.model';
import { EventStatusPipe } from '../../../shared/pipes/event-status.pipe';

/**
 * Carte d'un événement : composant ENFANT de EventList.
 *  - @Input  event / registered : données reçues du parent
 *  - @Output favoriteToggle     : prévient le parent d'un clic sur le cœur
 * La carte n'appelle aucun service : elle se contente d'afficher et d'émettre.
 */
@Component({
  selector: 'app-event-card',
  imports: [
    CardComponent,
    AppDatePipe,
    RouterLink,
    EventStatusPipe,
    IconComponent,
    ButtonComponent,
    CardBodyComponent,
    MetadataItemComponent,
    FavoriteButtonComponent,
    ProgressBarComponent,
    CardActionsComponent,
    CardHeaderComponent,
    StatusTonePipe,
    StatusBadgeComponent,
  ],
  templateUrl: './event-card.html',
})
export class EventCard {
  @Input({ required: true }) event!: CampusEvent;
  @Input() registered = false;
  @Output() favoriteToggle = new EventEmitter<CampusEvent>();

  get seatsLeft(): number {
    return remainingSeats(this.event);
  }

  /** Pourcentage de remplissage pour la barre de progression. */
  get fillRate(): number {
    return Math.min((this.event.registeredCount / this.event.capacity) * 100, 100);
  }

  onFavorite(e: MouseEvent): void {
    e.stopPropagation();
    e.preventDefault(); // évite de suivre le lien de la carte
    this.favoriteToggle.emit(this.event);
  }
}
