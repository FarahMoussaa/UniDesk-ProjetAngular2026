/**
 * Modèle d'un événement du campus.
 * Une interface TypeScript décrit la "forme" des données reçues du serveur :
 * elle n'existe qu'à la compilation et sert à détecter les erreurs de typage.
 */
export type EventCategory =
  'Technology' | 'Sport' | 'Culture' | 'Conference' | 'Workshop' | 'Club' | 'Charity';

export interface CampusEvent {
  id: number;
  title: string;
  description: string;
  category: EventCategory;
  startDate: string; // format ISO, ex. "2026-12-12T09:00:00"
  endDate: string;
  location: string;
  organizer: string;
  capacity: number;
  registeredCount: number;
  isFavorite: boolean;
  tags: string[];
}

/** Les quatre statuts possibles d'un événement (calculés, non stockés). */
export type EventStatus = 'upcoming' | 'ongoing' | 'full' | 'past';

export const EVENT_CATEGORIES: EventCategory[] = [
  'Technology',
  'Sport',
  'Culture',
  'Conference',
  'Workshop',
  'Club',
  'Charity',
];

/**
 * Calcule le statut d'un événement à partir de ses dates et de ses places.
 * Fonction "pure" (mêmes entrées => même sortie) : utilisée par le pipe
 * eventStatus ET la directive appEventStatus, pour ne pas dupliquer la logique.
 */
export function getEventStatus(event: CampusEvent, now: Date = new Date()): EventStatus {
  const start = new Date(event.startDate);
  const end = new Date(event.endDate);

  if (end < now) return 'past';
  if (start <= now && now <= end) return 'ongoing';
  if (event.registeredCount >= event.capacity) return 'full';
  return 'upcoming';
}

/** Nombre de places encore disponibles (jamais négatif). */
export function remainingSeats(event: CampusEvent): number {
  return Math.max(event.capacity - event.registeredCount, 0);
}
