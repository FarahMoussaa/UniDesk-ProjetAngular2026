import { Pipe, PipeTransform } from '@angular/core';
import { CampusEvent, EventStatus, getEventStatus } from '../../core/models/event.model';

const LABELS: Record<EventStatus, string> = {
  upcoming: 'Upcoming',
  ongoing: 'Ongoing',
  full: 'Full',
  past: 'Ended',
};

/**
 * Pipe personnalisé : transforme un événement en libellé de statut lisible.
 * Utilisation dans un template :  {{ event | eventStatus }}  =>  "Full"
 *
 * Un pipe est "pur" par défaut : Angular ne le ré-exécute que si la référence
 * de l'objet passé change, ce qui est performant.
 */
@Pipe({ name: 'eventStatus' })
export class EventStatusPipe implements PipeTransform {
  transform(event: CampusEvent | null | undefined, now: Date = new Date()): string {
    if (!event) return '';
    return LABELS[getEventStatus(event, now)];
  }
}
