export interface RequestSummary {
  id: string;
  studentId: string;
  title: string;
  status: 'submitted' | 'pending' | 'approved' | 'rejected' | 'completed' | 'closed';
  submittedAt: string;
}
export interface EventSummary {
  id: string;
  title: string;
  date: string;
  location: string;
}
export interface EventRegistration {
  id: string;
  studentId: string;
  eventId: string;
  createdAt?: string;
}
export interface AnnouncementSummary {
  id: string;
  title: string;
  date: string;
}
export interface ActivityItem {
  id: string;
  title: string;
  date: string;
  route: string;
}
export interface DashboardStats {
  requests: number;
  registrations: number;
  announcements: number;
  publications: number;
}
