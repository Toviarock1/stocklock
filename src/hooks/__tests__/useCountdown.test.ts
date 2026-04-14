import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCountdown } from '../useCountdown';

describe('useCountdown', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns correct initial minutes and seconds', () => {
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000 + 30 * 1000).toISOString(); // 5m 30s
    const { result } = renderHook(() => useCountdown(expiresAt));

    expect(result.current.minutes).toBe(5);
    expect(result.current.seconds).toBe(30);
    expect(result.current.isExpired).toBe(false);
  });

  it('counts down each second', () => {
    const expiresAt = new Date(Date.now() + 3000).toISOString(); // 3 seconds

    const { result } = renderHook(() => useCountdown(expiresAt));
    expect(result.current.totalSeconds).toBe(3);

    act(() => { vi.advanceTimersByTime(1000); });
    expect(result.current.totalSeconds).toBe(2);

    act(() => { vi.advanceTimersByTime(1000); });
    expect(result.current.totalSeconds).toBe(1);
  });

  it('marks isExpired when timer reaches zero', () => {
    const expiresAt = new Date(Date.now() + 2000).toISOString();
    const { result } = renderHook(() => useCountdown(expiresAt));

    expect(result.current.isExpired).toBe(false);

    act(() => { vi.advanceTimersByTime(3000); });

    expect(result.current.totalSeconds).toBe(0);
    expect(result.current.isExpired).toBe(true);
  });

  it('never goes below zero', () => {
    const expiresAt = new Date(Date.now() + 1000).toISOString();
    const { result } = renderHook(() => useCountdown(expiresAt));

    act(() => { vi.advanceTimersByTime(10000); });

    expect(result.current.totalSeconds).toBe(0);
    expect(result.current.minutes).toBe(0);
    expect(result.current.seconds).toBe(0);
  });

  it('returns isExpired immediately for a past expiry date', () => {
    const expiresAt = new Date(Date.now() - 1000).toISOString(); // already expired
    const { result } = renderHook(() => useCountdown(expiresAt));

    expect(result.current.isExpired).toBe(true);
    expect(result.current.totalSeconds).toBe(0);
  });

  it('cleans up interval on unmount', () => {
    const clearIntervalSpy = vi.spyOn(globalThis, 'clearInterval');
    const expiresAt = new Date(Date.now() + 60000).toISOString();
    const { unmount } = renderHook(() => useCountdown(expiresAt));

    unmount();

    expect(clearIntervalSpy).toHaveBeenCalled();
  });
});
