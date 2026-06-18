import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type AuthTab = 'signin' | 'signup';

interface OpenOptions {
  /** Which tab to land on. Defaults to 'signin'. */
  tab?: AuthTab;
  /** Callback fired after the user successfully authenticates. */
  onAuthenticated?: () => void;
  /** Optional human-readable reason ("Sign in to create a playlist"). */
  reason?: string;
}

interface AuthModalContextValue {
  isOpen: boolean;
  tab: AuthTab;
  reason: string | null;
  open: (opts?: OpenOptions) => void;
  close: () => void;
  setTab: (tab: AuthTab) => void;
  /** Internal: called by AuthModal after auth succeeds. */
  notifyAuthenticated: () => void;
}

const AuthModalContext = createContext<AuthModalContextValue | undefined>(undefined);

export function AuthModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [tab, setTab] = useState<AuthTab>('signin');
  const [reason, setReason] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  const open = useCallback((opts: OpenOptions = {}) => {
    setTab(opts.tab ?? 'signin');
    setReason(opts.reason ?? null);
    setPendingAction(() => opts.onAuthenticated ?? null);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    setReason(null);
    setPendingAction(null);
  }, []);

  const notifyAuthenticated = useCallback(() => {
    if (pendingAction) {
      pendingAction();
    }
    setIsOpen(false);
    setReason(null);
    setPendingAction(null);
  }, [pendingAction]);

  const value = useMemo<AuthModalContextValue>(
    () => ({ isOpen, tab, reason, open, close, setTab, notifyAuthenticated }),
    [isOpen, tab, reason, open, close, notifyAuthenticated],
  );

  return <AuthModalContext.Provider value={value}>{children}</AuthModalContext.Provider>;
}

export function useAuthModal(): AuthModalContextValue {
  const ctx = useContext(AuthModalContext);
  if (!ctx) throw new Error('useAuthModal must be used within AuthModalProvider');
  return ctx;
}
