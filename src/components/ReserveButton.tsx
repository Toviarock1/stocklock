import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useReserve } from '../hooks/useReserve';
import { useReservationContext } from '../context/ReservationContext';
import type { Product } from '../types';

interface ReserveButtonProps {
  product: Product;
  className?: string;
}

export function ReserveButton({ product, className = '' }: ReserveButtonProps) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { mutate, isPending } = useReserve();
  const { activeReservation } = useReservationContext();

  const isSoldOut = product.availableStock === 0;
  const hasActiveReservation =
    activeReservation !== null && activeReservation.status === 'PENDING';

  const handleClick = () => {
    if (!isAuthenticated) {
      navigate('/auth', { state: { from: window.location.pathname } });
      return;
    }
    mutate({ productId: product.id, quantity: 1 });
  };

  if (isSoldOut) {
    return (
      <button
        disabled
        className={`w-full py-2.5 px-4 rounded-lg font-semibold text-sm bg-zinc-700 text-zinc-500 cursor-not-allowed ${className}`}
      >
        Sold Out
      </button>
    );
  }

  if (hasActiveReservation) {
    return (
      <button
        disabled
        className={`w-full py-2.5 px-4 rounded-lg font-semibold text-sm bg-zinc-700 text-zinc-400 cursor-not-allowed ${className}`}
      >
        Active Reservation
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className={`w-full py-2.5 px-4 rounded-lg font-semibold text-sm transition-colors ${
        isPending
          ? 'bg-indigo-700 text-indigo-300 cursor-wait'
          : 'bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer'
      } ${className}`}
    >
      {isPending ? 'Reserving...' : 'Reserve'}
    </button>
  );
}
