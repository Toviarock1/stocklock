import { useQuery } from '@tanstack/react-query';
import { getProducts } from '../api/products';
import type { ProductFilters, ProductsResponse } from '../types';

export function useProducts(filters: ProductFilters = {}) {
  const query = useQuery<ProductsResponse, Error>({
    queryKey: ['products', filters],
    queryFn: () => getProducts(filters),
    refetchInterval: 5000,
  });

  return {
    products: query.data?.products ?? [],
    pagination: query.data?.pagination ?? null,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
