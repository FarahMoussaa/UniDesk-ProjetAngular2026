export type ServiceCategory =
  'Registrar' | 'Library' | 'Scholarships' | 'Internships' | 'Student Life';

export interface OpeningHours {
  day: string;
  hours: string;
}

export interface Procedure {
  id: number;
  serviceId: number;
  title: string;
  description: string;
  estimatedDays: number;
}

export interface UniversityService {
  id: number;
  name: string;
  category: ServiceCategory;
  shortDescription: string;
  description: string;
  icon: string;
  location: string;
  contactEmail: string;
  openingHours: OpeningHours[];
}
export const SERVICE_CATEGORIES: ServiceCategory[] = [
  'Registrar',
  'Library',
  'Scholarships',
  'Internships',
  'Student Life',
];
