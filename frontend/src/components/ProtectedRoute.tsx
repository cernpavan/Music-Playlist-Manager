import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { useAuthModal } from '../lib/authModal';
import { Spinner } from './Spinner';

interface Props {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: Props) {
  const { session, loading } = useAuth();
  const location = useLocation();
  const { open } = useAuthModal();

  const needsAuth = !loading && !session;

  useEffect(() => {
    if (needsAuth) {
      open({ tab: 'signin', reason: 'Sign in to view this page.' });
    }
  }, [needsAuth, open]);

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 dark:bg-slate-950">
        <Spinner />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}
