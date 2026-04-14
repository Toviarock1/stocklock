import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useReservationContext } from '../context/ReservationContext';

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { activeReservation } = useReservationContext();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-black/80 backdrop-blur border-b border-zinc-800">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="text-white font-bold text-lg tracking-tight">
          Stock<span className="text-indigo-400">Lock</span>
        </Link>

        <div className="flex items-center gap-3">
          {activeReservation && (
            <Link
              to="/my-reservation"
              className="text-sm text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
            >
              <span className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse" />
              Active Reservation
            </Link>
          )}

          {isAuthenticated ? (
            <>
              {user?.name && (
                <span className="text-zinc-400 text-sm hidden sm:block">{user.name}</span>
              )}
              <Link
                to="/my-reservation"
                className="text-sm text-zinc-300 hover:text-white transition-colors"
              >
                My Reservation
              </Link>
              <button
                onClick={handleLogout}
                className="text-sm text-zinc-400 hover:text-white transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              className="text-sm bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg font-medium transition-colors"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
