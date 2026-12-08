import { AppDatePipe } from './app-date.pipe';
describe('AppDatePipe', () => {
  const pipe = new AppDatePipe();
  it('formats dates and timestamps consistently', () => {
    expect(pipe.transform('2026-12-06')).toBe('06/12/2026');
    expect(pipe.transform('2026-02-09T12:00:00Z')).toBe('09/02/2026');
  });
  it('handles empty and invalid values', () => {
    expect(pipe.transform(null)).toBe('—');
    expect(pipe.transform('invalid')).toBe('—');
  });
});
