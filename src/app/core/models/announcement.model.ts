/** Annonce universitaire (collection "announcements"). */
export type AnnouncementPriority = 'high' | 'medium' | 'low';

export interface Announcement {
  id: number;
  title: string;
  summary: string;
  content: string;
  category: string;
  priority: AnnouncementPriority;
  author: string;
  publishedAt: string;
  isPinned: boolean;
  isRead: boolean;
}
