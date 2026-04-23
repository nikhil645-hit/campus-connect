import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Spinner } from '../common/Spinner.jsx';
import { useAuth } from '../../hooks/useAuth.js';

export const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  const loc = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  }
  return <Outlet />;
};
