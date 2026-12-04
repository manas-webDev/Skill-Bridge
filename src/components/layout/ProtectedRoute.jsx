import { Navigate, useLocation } from 'react-router-dom';

import { useAuth } from '../../hooks/useAuth';

import { Loader } from '../common/Loader';

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  const location = useLocation();

  if (loading) {
    return (
      <div className="max-w-[1200px] mx-auto px-6 py-12">
        <Loader label="Checking your session..." />
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: `${location.pathname}${location.search}${location.hash}` }}
        replace
      />
    );
  }

  return <>{children}</>;
}
