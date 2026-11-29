import { ActivityService } from './activity.service';
describe('ActivityService', () => {
  it('merges and sorts student activity and omits undated registrations', () => {
    const items = new ActivityService().merge(
      [
        {
          id: 'r1',
          studentId: 's1',
          title: 'Request',
          status: 'pending',
          submittedAt: '2026-11-20',
        },
      ],
      [
        { id: 'e1', studentId: 's1', eventId: 'ev1', createdAt: '2026-11-25' },
        { id: 'e2', studentId: 's1', eventId: 'ev2' },
      ],
      [],
    );
    expect(items.map((i) => i.id)).toEqual(['registration-e1', 'request-r1']);
  });
});
