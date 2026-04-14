import { useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { isAxiosError } from 'axios';
import { checkout } from '../api/reservations';
import { useReservationContext } from '../context/ReservationContext';
import { useAuth } from '../hooks/useAuth';
import { CountdownTimer } from '../components/CountdownTimer';
import type { CheckoutResponse } from '../types';

export function MyReservationPage() {
  const { isAuthenticated } = useAuth();
  const { activeReservation, clearActiveReservation } = useReservationContext();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [completedOrder, setCompletedOrder] = useState<CheckoutResponse | null>(null);
  const [hasExpired, setHasExpired] = useState(false);

  const handleExpire = useCallback(() => {
    setHasExpired(true);
    clearActiveReservation();
  }, [clearActiveReservation]);

  const checkoutMutation = useMutation({
    mutationFn: () => checkout(activeReservation!.id),
    onSuccess: (data) => {
      setCompletedOrder(data);
      clearActiveReservation();
      void queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Order completed!');
    },
    onError: (err: unknown) => {
      if (isAxiosError(err)) {
        const msg = (err.response?.data as { message?: string } | undefined)?.message;
        toast.error(msg ?? 'Checkout failed — please try again');
      } else {
        toast.error('Network error — check your connection');
      }
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <p className="text-zinc-400 mb-4">You need to be logged in to view your reservation.</p>
        <Link
          to="/auth"
          className="text-indigo-400 hover:underline font-medium"
        >
          Login →
        </Link>
      </div>
    );
  }

  if (completedOrder) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-green-950/40 border border-green-500/30 rounded-xl p-8">
          <div className="text-4xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold text-white mb-2">Order Confirmed!</h2>
          <p className="text-zinc-400 text-sm mb-4">Order ID: {completedOrder.order.id}</p>
          <p className="text-green-400 text-xl font-bold">
            Total: ${parseFloat(completedOrder.order.totalAmount).toFixed(2)}
          </p>
          <button
            onClick={() => { setCompletedOrder(null); navigate('/'); }}
            className="mt-6 text-sm text-indigo-400 hover:underline"
          >
            Back to Drop
          </button>
        </div>
      </div>
    );
  }

  if (hasExpired) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-white mb-3">My Reservation</h1>
        <p className="text-red-400 font-semibold text-lg mb-4">Your reservation expired</p>
        <Link to="/" className="text-sm text-indigo-400 hover:underline">Browse Products</Link>
      </div>
    );
  }

  if (!activeReservation) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-white mb-3">My Reservation</h1>
        <p className="text-zinc-400 mb-6">You have no active reservation.</p>
        <Link
          to="/"
          className="inline-block bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-lg font-medium text-sm transition-colors"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const isExpired = new Date(activeReservation.expiresAt).getTime() < Date.now();

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold text-white mb-6">My Reservation</h1>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-zinc-400 text-sm">Reservation ID</span>
          <span className="text-zinc-300 text-sm font-mono">{activeReservation.id.slice(0, 8)}…</span>
        </div>
        <div className="flex items-center justify-between mb-4">
          <span className="text-zinc-400 text-sm">Quantity</span>
          <span className="text-white font-semibold">{activeReservation.quantity}</span>
        </div>
        <div className="flex items-center justify-between mb-6">
          <span className="text-zinc-400 text-sm">Status</span>
          <span className="text-indigo-400 font-semibold">{activeReservation.status}</span>
        </div>

        <div className="border-t border-zinc-800 pt-6">
          {isExpired ? (
            <div className="text-center">
              <p className="text-red-400 font-semibold text-lg mb-4">Your reservation expired</p>
              <Link
                to="/"
                className="inline-block text-sm text-indigo-400 hover:underline"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            <>
              <p className="text-zinc-400 text-sm text-center mb-3">Time remaining</p>
              <CountdownTimer expiresAt={activeReservation.expiresAt} onExpire={handleExpire} />

              <button
                onClick={() => checkoutMutation.mutate()}
                disabled={checkoutMutation.isPending}
                className={`w-full mt-6 py-3 rounded-lg font-semibold text-sm transition-colors ${
                  checkoutMutation.isPending
                    ? 'bg-green-800 text-green-400 cursor-wait'
                    : 'bg-green-600 hover:bg-green-500 text-white cursor-pointer'
                }`}
              >
                {checkoutMutation.isPending ? 'Completing...' : 'Complete Checkout'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
