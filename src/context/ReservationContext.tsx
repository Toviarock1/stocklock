import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Reservation } from '../types';

const STORAGE_KEY = 'activeReservation';

function loadFromStorage(): Reservation | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const r = JSON.parse(raw) as Reservation;
    if (r.status !== 'PENDING') return null;
    if (new Date(r.expiresAt).getTime() < Date.now()) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return r;
  } catch {
    return null;
  }
}

interface ReservationContextValue {
  activeReservation: Reservation | null;
  setActiveReservation: (r: Reservation | null) => void;
  clearActiveReservation: () => void;
}

const ReservationContext = createContext<ReservationContextValue | null>(null);

export function ReservationProvider({ children }: { children: ReactNode }) {
  const [activeReservation, setActiveReservationState] = useState<Reservation | null>(
    loadFromStorage,
  );

  const setActiveReservation = useCallback((r: Reservation | null) => {
    if (r) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(r));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
    setActiveReservationState(r);
  }, []);

  const clearActiveReservation = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setActiveReservationState(null);
  }, []);

  const value = useMemo(
    () => ({ activeReservation, setActiveReservation, clearActiveReservation }),
    [activeReservation, setActiveReservation, clearActiveReservation],
  );

  return <ReservationContext.Provider value={value}>{children}</ReservationContext.Provider>;
}

export function useReservationContext(): ReservationContextValue {
  const ctx = useContext(ReservationContext);
  if (!ctx) throw new Error('useReservationContext must be used inside ReservationProvider');
  return ctx;
}
