import { ActivityService } from './activity.service';
import { AdministrativeRequest } from '../models/request.model';
import { Registration } from '../models/registration.model';
describe('ActivityService', () => {
  it('uses canonical dates, identifiers and feature detail routes', () => {
    const items = new ActivityService().merge(
      [{ id: 1, subject: 'Request', createdAt: '2026-11-20' } as AdministrativeRequest],
      [{ id: 1, eventId: 2, createdAt: '2026-11-25' } as Registration],
      [],
    );
    expect(items.map((i) => i.id)).toEqual(['registration-1', 'request-1']);
    expect(items[0].route).toBe('/campus-life/events/2');
    expect(items[1].route).toBe('/requests/1');
  });
});
