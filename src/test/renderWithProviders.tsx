import { type ReactNode } from 'react';
import { render, type RenderResult } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, type MemoryRouterProps } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { ReservationProvider } from '../context/ReservationContext';

interface Options {
  routerProps?: MemoryRouterProps;
  queryClient?: QueryClient;
}

export function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });
}

export function renderWithProviders(
  ui: ReactNode,
  { routerProps, queryClient }: Options = {},
): RenderResult {
  const client = queryClient ?? createTestQueryClient();

  return render(
    <QueryClientProvider client={client}>
      <AuthProvider>
        <ReservationProvider>
          <MemoryRouter {...routerProps}>{ui}</MemoryRouter>
        </ReservationProvider>
      </AuthProvider>
    </QueryClientProvider>,
  );
}
