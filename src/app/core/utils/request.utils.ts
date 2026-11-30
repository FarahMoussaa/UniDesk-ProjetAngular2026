import { AdministrativeRequest, RequestStatus } from '../models/request.model';

const FLOW: RequestStatus[] = ['Submitted', 'In review', 'Approved', 'Completed'];

const HISTORY_NOTES: Record<RequestStatus, string> = {
  Submitted: 'Request submitted by the student.',
  'In review': 'Your request is now being reviewed.',
  Approved: 'Your documents have been validated.',
  Completed: 'Your request is complete. The document is ready.',
  Rejected: 'Your request has been rejected.',
};

const SIMULATED_COMMENTS: Record<RequestStatus, string> = {
  Submitted: '',
  'In review': 'Your request has been assigned to an officer.',
  Approved: 'Your file is complete. The document is being prepared.',
  Completed: 'Your document is ready. Please bring your student card.',
  Rejected: '',
};

export const SIMULATED_REJECTION_REASON =
  'One or more documents are missing or unreadable. Please complete your file and submit a new request.';

export function generateReference(): string {
  const year = new Date().getFullYear();
  const suffix = Date.now().toString().slice(-6);
  return `REQ-${year}-${suffix}`;
}

export function nextStatus(status: RequestStatus): RequestStatus | null {
  const index = FLOW.indexOf(status);
  return index >= 0 && index < FLOW.length - 1 ? FLOW[index + 1] : null;
}

/** Builds the changes for "the administration moves the request one step forward" (demo). */
export function buildAdvance(
  request: AdministrativeRequest,
): Partial<AdministrativeRequest> | null {
  const next = nextStatus(request.status);
  if (!next) return null;

  const now = new Date().toISOString();
  const comment = SIMULATED_COMMENTS[next];
  return {
    status: next,
    updatedAt: now,
    history: [...request.history, { status: next, date: now, note: HISTORY_NOTES[next] }],
    comments: comment
      ? [
          ...request.comments,
          { id: Date.now(), author: request.serviceName, date: now, message: comment },
        ]
      : request.comments,
  };
}

/** Builds the changes for "the administration rejects the request" (demo). */
export function buildRejection(request: AdministrativeRequest): Partial<AdministrativeRequest> {
  const now = new Date().toISOString();
  return {
    status: 'Rejected',
    rejectionReason: SIMULATED_REJECTION_REASON,
    updatedAt: now,
    history: [...request.history, { status: 'Rejected', date: now, note: HISTORY_NOTES.Rejected }],
    comments: [
      ...request.comments,
      {
        id: Date.now(),
        author: request.serviceName,
        date: now,
        message: SIMULATED_REJECTION_REASON,
      },
    ],
  };
}
