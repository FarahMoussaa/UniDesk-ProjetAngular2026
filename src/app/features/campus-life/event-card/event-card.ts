import { DatePipe, NgClass, NgStyle } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  CalendarDays,
  CircleCheck,
  Heart,
  LucideAngularModule,
  MapPin,
  Users,
} from 'lucide-angular';
import { CampusEvent, remainingSeats } from '../../../core/models/event.model';
import { EventStatusDirective } from '../../../shared/directives/event-status.directive';
import { EventStatusPipe } from '../../../shared/pipes/event-status.pipe';
import { CATEGORY_STYLES } from '../category-style';

/**
 * Carte d'un événement : composant ENFANT de EventList.
 *  - @Input  event / registered : données reçues du parent
 *  - @Output favoriteToggle     : prévient le parent d'un clic sur le cœur
 * La carte n'appelle aucun service : elle se contente d'afficher et d'émettre.
 */
@Component({
  selector: 'app-event-card',
  imports: [
    RouterLink,
    DatePipe,
    NgClass,
    NgStyle,
    LucideAngularModule,
    EventStatusPipe,
    EventStatusDirective,
  ],
  templateUrl: './event-card.html',
})
export class EventCard {
  @Input({ required: true }) event!: CampusEvent;
  @Input() registered = false;
  @Output() favoriteToggle = new EventEmitter<CampusEvent>();

  readonly icons = { CalendarDays, MapPin, Users, Heart, CircleCheck };
  readonly categoryStyles = CATEGORY_STYLES;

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
