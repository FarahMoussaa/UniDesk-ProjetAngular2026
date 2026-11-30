import { Student } from './student.model';
import { AdministrativeRequest } from './request.model';
import { CampusEvent } from './event.model';
export interface ActivityItem {
  id: string;
  title: string;
  date: string;
  route: string;
}
export interface ChartDatum {
  label: string;
  value: number;
}
export interface MonthlyActivity {
  label: string;
  requests: number;
  registrations: number;
  publications: number;
}
export interface DashboardSnapshot {
  student: Student;
  requests: AdministrativeRequest[];
  events: CampusEvent[];
  activity: ActivityItem[];
  stats: {
    requests: number;
    registrations: number;
    announcements: number;
    publications: number;
    services: number;
    notifications: number;
    checklistPercent: number;
  };
  requestStatuses: ChartDatum[];
  monthlyActivity: MonthlyActivity[];
  checklist: { done: number; total: number };
  notices: { title: string; route: string }[];
}
