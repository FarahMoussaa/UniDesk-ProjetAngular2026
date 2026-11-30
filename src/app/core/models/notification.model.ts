/** Notification affichée dans le centre de notifications. */
export type NotificationType = 'event' | 'announcement' | 'request';

export interface AppNotification {
  id?: number;
  studentId: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  link: string | null; // route Angular vers laquelle naviguer au clic
}
