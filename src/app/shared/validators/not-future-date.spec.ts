import { FormControl } from '@angular/forms';
import { notFutureDate } from './not-future-date';
describe('notFutureDate', () => {
  it('rejects future dates and accepts past dates', () => {
    expect(notFutureDate(new FormControl('2999-01-01'))).toEqual({ notFutureDate: true });
    expect(notFutureDate(new FormControl('2020-01-01'))).toBeNull();
  });
  it('rejects invalid dates', () =>
    expect(notFutureDate(new FormControl('invalid'))).toEqual({ notFutureDate: true }));
});
