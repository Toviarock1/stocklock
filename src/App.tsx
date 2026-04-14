import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ReservationProvider } from './context/ReservationContext';
import { Navbar } from './components/Navbar';
import { DropPage } from './pages/DropPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { AuthPage } from './pages/AuthPage';
import { MyReservationPage } from './pages/MyReservationPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 0,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ReservationProvider>
          <BrowserRouter>
            <div className="min-h-screen bg-black text-white">
              <Navbar />
              <main>
                <Routes>
                  <Route path="/" element={<DropPage />} />
                  <Route path="/product/:id" element={<ProductDetailPage />} />
                  <Route path="/auth" element={<AuthPage />} />
                  <Route path="/my-reservation" element={<MyReservationPage />} />
                </Routes>
              </main>
            </div>
            <Toaster
              position="bottom-right"
              toastOptions={{
                style: {
                  background: '#1c1c1e',
                  color: '#f0f0f0',
                  border: '1px solid #3f3f46',
                  borderRadius: '10px',
                  fontSize: '14px',
                },
                success: {
                  iconTheme: { primary: '#4ade80', secondary: '#1c1c1e' },
                },
                error: {
                  iconTheme: { primary: '#f87171', secondary: '#1c1c1e' },
                },
              }}
            />
          </BrowserRouter>
        </ReservationProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
