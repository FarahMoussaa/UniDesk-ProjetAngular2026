export type RequestStatus = 'Submitted' | 'In review' | 'Approved' | 'Rejected' | 'Completed';

export const REQUEST_STATUSES: RequestStatus[] = [
  'Submitted',
  'In review',
  'Approved',
  'Rejected',
  'Completed',
];

export type DeliveryMethod = 'Pick up at the office' | 'Email (PDF)' | 'Postal mail';

export const DELIVERY_METHODS: DeliveryMethod[] = [
  'Pick up at the office',
  'Email (PDF)',
  'Postal mail',
];

export interface RequestHistoryEntry {
  status: RequestStatus;
  date: string; // ISO date
  note: string;
}

export interface RequestComment {
  id: number;
  author: string;
  date: string; // ISO date
  message: string;
}

export interface AdministrativeRequest {
  id: number;
  studentId: string;
  reference: string;
  procedureId: number;
  procedureTitle: string;
  serviceName: string;
  subject: string;
  description: string;
  contactEmail: string;
  contactPhone?: string;
  deliveryMethod: DeliveryMethod;
  deliveryAddress?: string;
  status: RequestStatus;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
  history: RequestHistoryEntry[];
  comments: RequestComment[];
}

/** What the form sends: everything except the id, which json-server generates. */
export type NewRequestPayload = Omit<AdministrativeRequest, 'id' | 'studentId'>;
