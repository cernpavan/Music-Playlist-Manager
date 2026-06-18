import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthModal } from '../lib/authModal';
import type { AuthTab } from '../lib/authModal';

interface Props {
  tab: AuthTab;
}

export function LegacyAuthRedirect({ tab }: Props) {
  const { open } = useAuthModal();

  useEffect(() => {
    open({ tab });
  }, [open, tab]);

  return <Navigate to="/" replace />;
}
