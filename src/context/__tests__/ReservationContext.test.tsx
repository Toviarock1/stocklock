import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { type ReactNode } from 'react';
import { ReservationProvider, useReservationContext } from '../ReservationContext';
import { makeReservation } from '../../test/factories';

function wrapper({ children }: { children: ReactNode }) {
  return <ReservationProvider>{children}</ReservationProvider>;
}

describe('ReservationContext', () => {
  it('starts with null when localStorage is empty', () => {
    const { result } = renderHook(() => useReservationContext(), { wrapper });
    expect(result.current.activeReservation).toBeNull();
  });

  it('restores a valid PENDING reservation from localStorage on mount', () => {
    const reservation = makeReservation();
    localStorage.setItem('activeReservation', JSON.stringify(reservation));

    const { result } = renderHook(() => useReservationContext(), { wrapper });
    expect(result.current.activeReservation?.id).toBe('res-1');
  });

  it('ignores an expired reservation in localStorage', () => {
    const expired = makeReservation({
      expiresAt: new Date(Date.now() - 1000).toISOString(),
    });
    localStorage.setItem('activeReservation', JSON.stringify(expired));

    const { result } = renderHook(() => useReservationContext(), { wrapper });
    expect(result.current.activeReservation).toBeNull();
  });

  it('ignores a non-PENDING reservation in localStorage', () => {
    const completed = makeReservation({ status: 'COMPLETED' });
    localStorage.setItem('activeReservation', JSON.stringify(completed));

    const { result } = renderHook(() => useReservationContext(), { wrapper });
    expect(result.current.activeReservation).toBeNull();
  });

  it('setActiveReservation saves to state and localStorage', () => {
    const { result } = renderHook(() => useReservationContext(), { wrapper });
    const reservation = makeReservation();

    act(() => { result.current.setActiveReservation(reservation); });

    expect(result.current.activeReservation?.id).toBe('res-1');
    expect(JSON.parse(localStorage.getItem('activeReservation')!)).toMatchObject({ id: 'res-1' });
  });

  it('clearActiveReservation removes from state and localStorage', () => {
    const reservation = makeReservation();
    localStorage.setItem('activeReservation', JSON.stringify(reservation));

    const { result } = renderHook(() => useReservationContext(), { wrapper });
    expect(result.current.activeReservation).not.toBeNull();

    act(() => { result.current.clearActiveReservation(); });

    expect(result.current.activeReservation).toBeNull();
    expect(localStorage.getItem('activeReservation')).toBeNull();
  });
});
