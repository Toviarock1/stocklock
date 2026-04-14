import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { type ReactNode } from 'react';
import { AuthProvider, useAuthContext } from '../AuthContext';
import { makeToken } from '../../test/factories';

function wrapper({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}

describe('AuthContext', () => {
  describe('initial state', () => {
    it('is unauthenticated with no token in localStorage', () => {
      const { result } = renderHook(() => useAuthContext(), { wrapper });
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.token).toBeNull();
      expect(result.current.user).toBeNull();
    });

    it('restores auth state from localStorage on mount (persists across refresh)', () => {
      const token = makeToken({ id: 'user-1', email: 'jane@example.com', name: 'Jane' });
      localStorage.setItem('token', token);

      const { result } = renderHook(() => useAuthContext(), { wrapper });

      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.token).toBe(token);
      expect(result.current.user?.email).toBe('jane@example.com');
      expect(result.current.user?.name).toBe('Jane');
    });
  });

  describe('login()', () => {
    it('sets isAuthenticated, token, and decoded user', () => {
      const { result } = renderHook(() => useAuthContext(), { wrapper });
      const token = makeToken({ id: 'user-2', email: 'bob@example.com', name: 'Bob' });

      act(() => { result.current.login(token); });

      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.token).toBe(token);
      expect(result.current.user?.id).toBe('user-2');
      expect(result.current.user?.email).toBe('bob@example.com');
    });

    it('persists the token to localStorage', () => {
      const { result } = renderHook(() => useAuthContext(), { wrapper });
      const token = makeToken();

      act(() => { result.current.login(token); });

      expect(localStorage.getItem('token')).toBe(token);
    });
  });

  describe('logout()', () => {
    it('clears isAuthenticated, token, and user', () => {
      const token = makeToken();
      localStorage.setItem('token', token);

      const { result } = renderHook(() => useAuthContext(), { wrapper });
      expect(result.current.isAuthenticated).toBe(true);

      act(() => { result.current.logout(); });

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.token).toBeNull();
      expect(result.current.user).toBeNull();
    });

    it('removes token and reservation from localStorage', () => {
      localStorage.setItem('token', makeToken());
      localStorage.setItem('activeReservation', JSON.stringify({ id: 'res-1' }));

      const { result } = renderHook(() => useAuthContext(), { wrapper });

      act(() => { result.current.logout(); });

      expect(localStorage.getItem('token')).toBeNull();
      expect(localStorage.getItem('activeReservation')).toBeNull();
    });
  });
});
