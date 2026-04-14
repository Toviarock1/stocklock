import axiosInstance from './axios';
import type { ApiResponse, CheckoutResponse, Reservation, ReserveBody } from '../types';

export async function reserveProduct(body: ReserveBody): Promise<Reservation> {
  const res = await axiosInstance.post<ApiResponse<Reservation>>('/reservations/reserve', body);
  return res.data.data;
}

export async function checkout(reservationId: string): Promise<CheckoutResponse> {
  const res = await axiosInstance.post<ApiResponse<CheckoutResponse>>(
    `/reservations/${reservationId}/checkout`,
  );
  return res.data.data;
}
