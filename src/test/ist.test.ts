import { describe, it, expect } from 'vitest';
import {
  formatISTTime,
  formatISTDate,
  istInputsToUtcIso,
  getCountdownBreakdown,
} from '@/lib/ist';

describe('IST (Asia/Kolkata) Date & Countdown Utilities', () => {
  it('converts IST date and time inputs accurately to UTC ISO (-05:30)', () => {
    const utcIso = istInputsToUtcIso('2026-11-30', '18:30');
    expect(utcIso).toBe('2026-11-30T13:00:00.000Z');
    expect(formatISTTime(utcIso)).toContain('06:30');
    expect(formatISTTime(utcIso)).toContain('IST');
    expect(formatISTDate(utcIso)).toContain('Nov');
  });

  it('computes active and expired countdown breakdowns accurately', () => {
    const base = Date.UTC(2026, 10, 30, 12, 0, 0);
    const deadline = new Date(base + 12 * 60_000 + 34_000).toISOString();
    const created = new Date(base - 18 * 60_000).toISOString();

    const active = getCountdownBreakdown(deadline, created, base);
    expect(active.isExpired).toBe(false);
    expect(active.minutes).toBe(12);
    expect(active.seconds).toBe(34);
    expect(active.formatted).toBe('12m 34s');

    const expired = getCountdownBreakdown(deadline, created, base + 15 * 60_000);
    expect(expired.isExpired).toBe(true);
    expect(expired.totalSeconds).toBe(0);
    expect(expired.formatted).toBe('Expired');
  });
});
