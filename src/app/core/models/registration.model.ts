/** Inscription d'un étudiant à un événement (collection "registrations"). */
export type StudyLevel = 'L1' | 'L2' | 'L3' | 'M1' | 'M2' | 'PhD';

export interface Registration {
  id?: number; // optionnel : c'est JSON Server qui génère l'id lors du POST
  eventId: number;
  userId: string; // étudiant connecté
  fullName: string;
  email: string;
  studentNumber: string;
  phone: string;
  level: StudyLevel;
  motivation: string;
  createdAt: string;
}

/** Données saisies dans le formulaire (sans les champs techniques). */
export type RegistrationFormValue = Omit<Registration, 'id' | 'eventId' | 'userId' | 'createdAt'>;

export const STUDY_LEVELS: StudyLevel[] = ['L1', 'L2', 'L3', 'M1', 'M2', 'PhD'];
