import { Navigate, useLocation } from 'react-router';
import { useAuthStore } from '../store/authStore';

/**
 * Protects routes that require authentication (and optionally a specific role).
 * Unauthenticated users are redirected to /login; unauthorized roles get /403.
 */
export function ProtectedRoute({ children, requiredRole = null }) {
  const user = useAuthStore((s) => s.user);
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/403" replace />;
  }
  return children;
}
