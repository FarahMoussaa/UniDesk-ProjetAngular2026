export type PublicationType = 'lost' | 'found';
export type PublicationStatus = 'active' | 'recovered' | 'closed';
export type ItemCategory =
  'electronics' | 'documents' | 'accessories' | 'clothing' | 'books' | 'other';

export interface LostFoundItem {
  id: string;
  studentId: string;
  type: PublicationType;
  title: string;
  description: string;
  category: ItemCategory;
  location: string;
  date: string;
  imageUrl?: string;
  contactInfo?: string;
  status: PublicationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface LostFoundItemInput {
  studentId: string;
  type: PublicationType;
  title: string;
  description: string;
  category: ItemCategory;
  location: string;
  date: string;
  imageUrl?: string;
  contactInfo?: string;
  status?: PublicationStatus;
}

export interface LostFoundFilters {
  search?: string;
  category?: ItemCategory;
  location?: string;
  type?: PublicationType;
  status?: PublicationStatus;
  dateFrom?: string;
  dateTo?: string;
  sort?: 'date-desc' | 'date-asc' | 'title-asc';
  studentId?: string;
}

export const ITEM_CATEGORIES: { value: ItemCategory; label: string }[] = [
  { value: 'electronics', label: 'Electronics' },
  { value: 'documents', label: 'Documents' },
  { value: 'accessories', label: 'Accessories' },
  { value: 'clothing', label: 'Clothing' },
  { value: 'books', label: 'Books' },
  { value: 'other', label: 'Other' },
];

export const PUBLICATION_TYPES: { value: PublicationType; label: string }[] = [
  { value: 'lost', label: 'Lost' },
  { value: 'found', label: 'Found' },
];

export const PUBLICATION_STATUSES: { value: PublicationStatus; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'recovered', label: 'Recovered' },
  { value: 'closed', label: 'Closed' },
];
