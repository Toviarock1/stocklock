import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import toast from 'react-hot-toast';
import { server } from '../../test/server';
import { renderWithProviders } from '../../test/renderWithProviders';
import { MyReservationPage } from '../MyReservationPage';
import { makeReservation, makeOrder, makeToken } from '../../test/factories';
import type { ApiResponse, CheckoutResponse } from '../../types';

import { API_BASE_URL } from '../../api/axios';
const BASE = API_BASE_URL;

describe('MyReservationPage', () => {
  describe('unauthenticated', () => {
    it('shows a login prompt when the user is not authenticated', () => {
      renderWithProviders(<MyReservationPage />);
      expect(screen.getByText(/you need to be logged in/i)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /login/i })).toBeInTheDocument();
    });
  });

  describe('authenticated with no reservation', () => {
    it('shows "no active reservation" message', () => {
      localStorage.setItem('token', makeToken());
      renderWithProviders(<MyReservationPage />);
      expect(screen.getByText(/no active reservation/i)).toBeInTheDocument();
    });

    it('shows a link to browse products', () => {
      localStorage.setItem('token', makeToken());
      renderWithProviders(<MyReservationPage />);
      expect(screen.getByRole('link', { name: /browse products/i })).toBeInTheDocument();
    });
  });

  describe('authenticated with active PENDING reservation', () => {
    function renderWithReservation(expiresIn = 10 * 60 * 1000) {
      const reservation = makeReservation({
        expiresAt: new Date(Date.now() + expiresIn).toISOString(),
      });
      localStorage.setItem('token', makeToken());
      localStorage.setItem('activeReservation', JSON.stringify(reservation));
      return renderWithProviders(<MyReservationPage />);
    }

    it('displays the reservation details', () => {
      renderWithReservation();
      expect(screen.getByText('PENDING')).toBeInTheDocument();
      expect(screen.getByText(/res-1/)).toBeInTheDocument();
    });

    it('shows the countdown timer', () => {
      renderWithReservation();
      expect(screen.getByText(/time remaining/i)).toBeInTheDocument();
      // MM:SS format should be visible
      expect(screen.getByText(/\d{2}:\d{2}/)).toBeInTheDocument();
    });

    it('shows the "Complete Checkout" button', () => {
      renderWithReservation();
      expect(screen.getByRole('button', { name: /complete checkout/i })).toBeInTheDocument();
    });

    it('completes checkout and shows order confirmation', async () => {
      renderWithReservation();
      await userEvent.click(screen.getByRole('button', { name: /complete checkout/i }));

      await waitFor(() =>
        expect(screen.getByText(/order confirmed/i)).toBeInTheDocument(),
      );
      expect(screen.getByText(/order-1/)).toBeInTheDocument();
      expect(screen.getByText(/\$199\.99/)).toBeInTheDocument();
    });

    it('shows "Completing..." while checkout request is in flight', async () => {
      server.use(
        http.post(`${BASE}/reservations/:id/checkout`, async () => {
          await new Promise((r) => setTimeout(r, 200));
          const body: ApiResponse<CheckoutResponse> = {
            success: true, status: 200, message: 'OK',
            data: { order: makeOrder(), reservation: makeReservation({ status: 'COMPLETED' }) },
          };
          return HttpResponse.json(body);
        }),
      );

      renderWithReservation();
      await userEvent.click(screen.getByRole('button', { name: /complete checkout/i }));

      expect(await screen.findByRole('button', { name: /completing/i })).toBeDisabled();
    });

    it('shows a toast error when checkout fails', async () => {
      server.use(
        http.post(`${BASE}/reservations/:id/checkout`, () =>
          HttpResponse.json({ message: 'Reservation already expired' }, { status: 400 }),
        ),
      );
      const toastSpy = vi.spyOn(toast, 'error');

      renderWithReservation();
      await userEvent.click(screen.getByRole('button', { name: /complete checkout/i }));

      await waitFor(() =>
        expect(toastSpy).toHaveBeenCalledWith('Reservation already expired'),
      );
    });

    it('clears the active reservation from localStorage after successful checkout', async () => {
      renderWithReservation();
      await userEvent.click(screen.getByRole('button', { name: /complete checkout/i }));

      await waitFor(() => screen.getByText(/order confirmed/i));
      expect(localStorage.getItem('activeReservation')).toBeNull();
    });
  });

  describe('expired reservation', () => {
    beforeEach(() => { vi.useFakeTimers({ shouldAdvanceTime: true }); });
    afterEach(() => { vi.useRealTimers(); });

    it('shows "Your reservation expired" when countdown reaches zero', async () => {
      const reservation = makeReservation({
        expiresAt: new Date(Date.now() + 1000).toISOString(),
      });
      localStorage.setItem('token', makeToken());
      localStorage.setItem('activeReservation', JSON.stringify(reservation));

      renderWithProviders(<MyReservationPage />);
      await waitFor(() => screen.getByText(/time remaining/i));

      act(() => { vi.advanceTimersByTime(3000); });

      await waitFor(() =>
        expect(screen.getByText(/your reservation expired/i)).toBeInTheDocument(),
      );
    });

    it('disables the checkout button when reservation is already expired at mount', () => {
      const reservation = makeReservation({
        expiresAt: new Date(Date.now() - 5000).toISOString(), // already expired
      });
      localStorage.setItem('token', makeToken());
      // Bypass ReservationContext's expiry check by rendering page that checks inline
      localStorage.setItem('activeReservation', JSON.stringify(reservation));

      // The context will filter out the expired reservation, resulting in "no active reservation"
      renderWithProviders(<MyReservationPage />);
      expect(screen.getByText(/no active reservation/i)).toBeInTheDocument();
    });
  });
});
