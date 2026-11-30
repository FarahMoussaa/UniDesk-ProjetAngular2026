import { TimeAgoPipe } from './time-ago.pipe';

describe('TimeAgoPipe', () => {
  let pipe: TimeAgoPipe;

  beforeEach(() => {
    pipe = new TimeAgoPipe();
  });

  it('formats seconds ago', () => {
    const date = new Date(Date.now() - 30 * 1000).toISOString();
    expect(pipe.transform(date)).toBe('30s ago');
  });

  it('formats minutes ago', () => {
    const date = new Date(Date.now() - 90 * 1000).toISOString();
    expect(pipe.transform(date)).toBe('1m ago');
  });

  it('formats hours ago', () => {
    const date = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString();
    expect(pipe.transform(date)).toBe('3h ago');
  });

  it('formats days ago', () => {
    const date = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString();
    expect(pipe.transform(date)).toBe('5d ago');
  });

  it('returns dash for missing value', () => {
    expect(pipe.transform(null)).toBe('—');
    expect(pipe.transform(undefined)).toBe('—');
  });
});
