import { renderHook, waitFor, act } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import toast from 'react-hot-toast';
import { server } from '../../test/server';
import { useReserve } from '../useReserve';
import { createTestQueryClient } from '../../test/renderWithProviders';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReservationProvider } from '../../context/ReservationContext';
import { createElement, type ReactNode } from 'react';

import { API_BASE_URL } from '../../api/axios';
const BASE = API_BASE_URL;

function wrapper({ children }: { children: ReactNode }) {
  return createElement(
    QueryClientProvider,
    { client: createTestQueryClient() },
    createElement(ReservationProvider, null, children),
  );
}

describe('useReserve', () => {
  it('calls the reserve endpoint and saves the reservation on success', async () => {
    const { result } = renderHook(() => useReserve(), { wrapper });

    act(() => {
      result.current.mutate({ productId: 'prod-1', quantity: 1 });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.id).toBe('res-1');
    expect(result.current.data?.status).toBe('PENDING');
  });

  it('shows a conflict toast on 409', async () => {
    server.use(
      http.post(`${BASE}/reservations/reserve`, () =>
        HttpResponse.json({ message: 'Conflict' }, { status: 409 }),
      ),
    );
    const toastSpy = vi.spyOn(toast, 'error');

    const { result } = renderHook(() => useReserve(), { wrapper });

    act(() => {
      result.current.mutate({ productId: 'prod-1', quantity: 1 });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(toastSpy).toHaveBeenCalledWith('Conflict — please try again');
  });

  it('shows a rate-limit toast on 429', async () => {
    server.use(
      http.post(`${BASE}/reservations/reserve`, () =>
        HttpResponse.json({ message: 'Too Many Requests' }, { status: 429 }),
      ),
    );
    const toastSpy = vi.spyOn(toast, 'error');

    const { result } = renderHook(() => useReserve(), { wrapper });

    act(() => {
      result.current.mutate({ productId: 'prod-1', quantity: 1 });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(toastSpy).toHaveBeenCalledWith('Too many attempts — slow down');
  });

  it('shows a network error toast on unexpected error', async () => {
    server.use(
      http.post(`${BASE}/reservations/reserve`, () =>
        HttpResponse.json({ message: 'Internal Server Error' }, { status: 500 }),
      ),
    );
    const toastSpy = vi.spyOn(toast, 'error');

    const { result } = renderHook(() => useReserve(), { wrapper });

    act(() => {
      result.current.mutate({ productId: 'prod-1', quantity: 1 });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(toastSpy).toHaveBeenCalledWith('Network error — check your connection');
  });
});
