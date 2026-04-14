import { useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { FilterBar } from '../components/FilterBar';
import { useProducts } from '../hooks/useProducts';

export function DropPage() {
  const [search, setSearch] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);

  const { products, isLoading, error } = useProducts({
    name: search || undefined,
    inStock: inStockOnly ? 'true' : undefined,
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-1">Product Drop</h1>
        <p className="text-zinc-400 text-sm">
          Stock updates every 5 seconds — grab yours before it's gone.
        </p>
      </div>

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        inStockOnly={inStockOnly}
        onInStockChange={setInStockOnly}
      />

      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 h-52 animate-pulse"
            />
          ))}
        </div>
      )}

      {error && (
        <div className="text-center py-16">
          <p className="text-red-400 font-medium">Failed to load products.</p>
          <p className="text-zinc-500 text-sm mt-1">Please check your connection and try again.</p>
        </div>
      )}

      {!isLoading && !error && products.length === 0 && (
        <div className="text-center py-16">
          <p className="text-zinc-400">No products found.</p>
        </div>
      )}

      {!isLoading && !error && products.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
