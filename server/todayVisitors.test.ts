import { it, expect, vi } from 'vitest';
import { recordVisitorEvent, todayVisitors } from './db';
it('counts one browser per Vietnam calendar day', async () => {
  vi.useFakeTimers();
  try {
    vi.setSystemTime(new Date('2026-12-15T16:59:59Z'));
    await recordVisitorEvent('visitor1', '/');
    await recordVisitorEvent('visitor1', '/products');
    await recordVisitorEvent('visitor2', '/');
    expect(await todayVisitors()).toBe(2);
    vi.setSystemTime(new Date('2026-12-15T17:00:00Z'));
    expect(await todayVisitors()).toBe(0);
    await recordVisitorEvent('visitor1', '/');
    expect(await todayVisitors()).toBe(1);
  } finally { vi.useRealTimers(); }
});
