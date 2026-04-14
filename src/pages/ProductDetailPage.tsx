import { useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getProductById } from '../api/products';
import type { Product } from '../types';
import { StockBadge } from '../components/StockBadge';
import { ReserveButton } from '../components/ReserveButton';
import { CountdownTimer } from '../components/CountdownTimer';
import { useReservationContext } from '../context/ReservationContext';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { activeReservation, clearActiveReservation } = useReservationContext();

  const { data: product, isLoading, error } = useQuery<Product, Error>({
    queryKey: ['product', id],
    queryFn: () => getProductById(id!),
    enabled: !!id,
    refetchInterval: 5000,
  });

  const handleExpire = useCallback(() => {
    clearActiveReservation();
  }, [clearActiveReservation]);

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 animate-pulse h-64" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <p className="text-red-400 font-medium">Product not found.</p>
        <Link to="/" className="text-indigo-400 hover:underline text-sm mt-2 block">
          Back to Drop
        </Link>
      </div>
    );
  }

  const price = parseFloat(product.price).toFixed(2);
  const reservationIsForThisProduct =
    activeReservation?.productId === product.id && activeReservation?.status === 'PENDING';

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <Link to="/" className="text-zinc-400 hover:text-white text-sm mb-6 inline-block transition-colors">
        ← Back to Drop
      </Link>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8">
        <div className="flex items-start justify-between gap-4 mb-4">
          <h1 className="text-2xl font-bold text-white">{product.name}</h1>
          <StockBadge availableStock={product.availableStock} />
        </div>

        <p className="text-zinc-400 leading-relaxed mb-6">{product.description}</p>

        <div className="flex items-center gap-6 mb-8 text-sm text-zinc-500">
          <span>Total stock: <strong className="text-zinc-300">{product.totalStock}</strong></span>
          <span>Available: <strong className="text-zinc-300">{product.availableStock}</strong></span>
        </div>

        <div className="flex items-center justify-between mb-6">
          <span className="text-3xl font-bold text-white">${price}</span>
        </div>

        {reservationIsForThisProduct ? (
          <div className="bg-indigo-950/50 border border-indigo-500/30 rounded-xl p-6 text-center">
            <p className="text-indigo-300 font-medium mb-3">Reservation active — expires in:</p>
            <CountdownTimer expiresAt={activeReservation.expiresAt} onExpire={handleExpire} />
            <Link
              to="/my-reservation"
              className="mt-4 inline-block text-sm text-indigo-400 hover:underline"
            >
              View reservation →
            </Link>
          </div>
        ) : (
          <ReserveButton product={product} className="max-w-xs" />
        )}
      </div>
    </div>
  );
}
