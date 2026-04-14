import { Link } from 'react-router-dom';
import type { Product } from '../types';
import { StockBadge } from './StockBadge';
import { ReserveButton } from './ReserveButton';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const price = parseFloat(product.price).toFixed(2);

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col gap-4 hover:border-zinc-700 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <Link
          to={`/product/${product.id}`}
          className="text-white font-semibold text-lg leading-tight hover:text-indigo-400 transition-colors"
        >
          {product.name}
        </Link>
        <StockBadge availableStock={product.availableStock} />
      </div>

      <p className="text-zinc-400 text-sm leading-relaxed line-clamp-3 flex-1">
        {product.description}
      </p>

      <div className="flex items-center justify-between">
        <span className="text-white text-xl font-bold">${price}</span>
        <span className="text-zinc-500 text-xs">
          {product.totalStock} total
        </span>
      </div>

      <ReserveButton product={product} />
    </div>
  );
}
