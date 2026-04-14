import type { ChangeEvent } from 'react';

interface FilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  inStockOnly: boolean;
  onInStockChange: (value: boolean) => void;
}

export function FilterBar({ search, onSearchChange, inStockOnly, onInStockChange }: FilterBarProps) {
  const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
    onSearchChange(e.target.value);
  };

  const handleToggle = (e: ChangeEvent<HTMLInputElement>) => {
    onInStockChange(e.target.checked);
  };

  return (
    <div className="flex flex-col sm:flex-row gap-3 mb-6">
      <input
        type="text"
        value={search}
        onChange={handleSearch}
        placeholder="Search products..."
        className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition-colors text-sm"
      />
      <label className="flex items-center gap-2 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={handleToggle}
          className="w-4 h-4 accent-indigo-500"
        />
        <span className="text-zinc-300 text-sm font-medium">In Stock Only</span>
      </label>
    </div>
  );
}
