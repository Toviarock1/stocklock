import axiosInstance from './axios';
import type { ApiResponse, Product, ProductFilters, ProductsResponse } from '../types';

export async function getProducts(params?: ProductFilters): Promise<ProductsResponse> {
  const res = await axiosInstance.get<ApiResponse<ProductsResponse>>('/products', { params });
  return res.data.data;
}

export async function getProductById(id: string): Promise<Product> {
  const res = await axiosInstance.get<ApiResponse<Product>>(`/products/${id}`);
  return res.data.data;
}
