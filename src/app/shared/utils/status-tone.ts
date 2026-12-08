export type StatusTone = 'info' | 'warning' | 'success' | 'error' | 'neutral';

/** Maps any status label to one of the semantic colors of the design system. */
export function statusTone(status: string): StatusTone {
  switch (status.toLowerCase()) {
    case 'submitted':
    case 'ongoing':
    case 'upcoming':
    case 'normal':
    case 'info':
      return 'info';
    case 'pending':
    case 'full':
    case 'lost':
    case 'in review':
      return 'warning';
    case 'approved':
    case 'open now':
    case 'returned':
    case 'active':
    case 'recovered':
    case 'found':
    case 'completed':
      return 'success';
    case 'rejected':
    case 'important':
    case 'failed':
      return 'error';
    default:
      return 'neutral';
  }
}

export const TONE_BADGE_CLASSES: Record<StatusTone, string> = {
  info: 'bg-info/10 text-info',
  warning: 'bg-warning/10 text-warning',
  success: 'bg-success/10 text-success',
  error: 'bg-error/10 text-error',
  neutral: 'bg-border text-muted',
};

export const TONE_DOT_CLASSES: Record<StatusTone, string> = {
  info: 'bg-info',
  warning: 'bg-warning',
  success: 'bg-success',
  error: 'bg-error',
  neutral: 'bg-muted',
};
