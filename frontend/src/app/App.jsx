import { useEffect } from 'react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { RouterProvider } from 'react-router';
import { apiClient } from '../api/client';
import { createAppRouter } from './router';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
    },
  },
});

const router = createAppRouter();

function StoreSettingsBootstrap() {
  const { data } = useQuery({
    queryKey: ['store-settings'],
    queryFn: () => apiClient.getSettings(),
    staleTime: 5 * 60_000,
    retry: false,
  });

  useEffect(() => {
    const settings = data?.data ?? data;
    if (!settings || typeof document === 'undefined') return;
    if (settings.theme_primary) {
      document.documentElement.style.setProperty('--color-primary', settings.theme_primary);
    }
    if (settings.theme_sale) {
      document.documentElement.style.setProperty('--color-sale', settings.theme_sale);
    }
  }, [data]);

  return null;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <StoreSettingsBootstrap />
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
