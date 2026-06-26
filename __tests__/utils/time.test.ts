import { formatTime, pad } from '../../src/utils/time';

// ─── formatTime ───────────────────────────────────────────────────────────────

describe('formatTime', () => {
  it('formats 0 seconds as 00:00', () => {
    expect(formatTime(0)).toBe('00:00');
  });

  it('formats 90 seconds as 01:30', () => {
    expect(formatTime(90)).toBe('01:30');
  });

  it('formats 60 seconds as 01:00', () => {
    expect(formatTime(60)).toBe('01:00');
  });

  it('formats 25 minutes correctly', () => {
    expect(formatTime(25 * 60)).toBe('25:00');
  });

  it('pads single-digit minutes and seconds', () => {
    expect(formatTime(65)).toBe('01:05');
  });

  it('formats 59 seconds as 00:59', () => {
    expect(formatTime(59)).toBe('00:59');
  });

  it('handles large values without breaking', () => {
    expect(formatTime(3600)).toBe('60:00');
  });
});

// ─── pad ─────────────────────────────────────────────────────────────────────

describe('pad', () => {
  it('pads single digit numbers', () => {
    expect(pad(0)).toBe('00');
    expect(pad(5)).toBe('05');
    expect(pad(9)).toBe('09');
  });

  it('does not pad two-digit numbers', () => {
    expect(pad(10)).toBe('10');
    expect(pad(59)).toBe('59');
  });

  it('does not truncate numbers larger than 2 digits', () => {
    expect(pad(100)).toBe('100');
  });
});
