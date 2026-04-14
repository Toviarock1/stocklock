import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { reserveProduct } from '../api/reservations';
import { useReservationContext } from '../context/ReservationContext';
import type { ReserveBody } from '../types';
import { isAxiosError } from 'axios';

export function useReserve() {
  const queryClient = useQueryClient();
  const { setActiveReservation } = useReservationContext();

  return useMutation({
    mutationFn: (body: ReserveBody) => reserveProduct(body),
    onSuccess: (reservation) => {
      setActiveReservation(reservation);
      void queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (err: unknown) => {
      if (isAxiosError(err)) {
        const status = err.response?.status;
        if (status === 409) {
          toast.error('Conflict — please try again');
          return;
        }
        if (status === 429) {
          toast.error('Too many attempts — slow down');
          return;
        }
      }
      const message = err instanceof Error ? err.message : 'Unknown error';
      if (message.toLowerCase().includes('network')) {
        toast.error('Network error — check your connection');
      } else {
        toast.error('Network error — check your connection');
      }
    },
  });
}
