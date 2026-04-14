interface StockBadgeProps {
  availableStock: number;
}

export function StockBadge({ availableStock }: StockBadgeProps) {
  if (availableStock === 0) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-red-500/20 text-red-400 border border-red-500/30">
        Sold Out
      </span>
    );
  }

  if (availableStock <= 10) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
        {availableStock} left
      </span>
    );
  }

  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-green-500/20 text-green-400 border border-green-500/30">
      {availableStock} left
    </span>
  );
}
