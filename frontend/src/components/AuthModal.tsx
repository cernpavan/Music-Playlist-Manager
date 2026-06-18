import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { useAuth } from '../lib/auth';
import { useAuthModal } from '../lib/authModal';
import { authSchema } from '../lib/validation';
import { Button } from './Button';
import { LogoMark } from './LogoMark';
import { VerificationSentCard } from './VerificationSentCard';

type View = 'form' | 'verification-sent';

const inputCls =
  'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500';

export function AuthModal() {
  const { isOpen, tab, reason, close, setTab, notifyAuthenticated } = useAuthModal();
  const { signIn, signUp } = useAuth();

  const [view, setView] = useState<View>('form');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [pendingEmail, setPendingEmail] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setView('form');
    setEmail('');
    setPassword('');
    setErrors({});
    setPendingEmail('');
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') close();
    }
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, close]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});

    const parsed = authSchema.safeParse({ email, password });
    if (!parsed.success) {
      const fieldErrors: { email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as 'email' | 'password';
        if (!fieldErrors[field]) fieldErrors[field] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    setSubmitting(true);
    try {
      if (tab === 'signin') {
        await signIn(parsed.data.email, parsed.data.password);
        toast.success('Welcome back!');
        notifyAuthenticated();
      } else {
        const { needsConfirmation } = await signUp(
          parsed.data.email,
          parsed.data.password,
        );
        if (needsConfirmation) {
          setPendingEmail(parsed.data.email);
          setView('verification-sent');
        } else {
          toast.success('Account created');
          notifyAuthenticated();
        }
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 backdrop-blur-md sm:items-center dark:bg-slate-950/60"
          role="dialog"
          aria-modal="true"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.26, ease: [0.25, 1, 0.5, 1] }}
            className="relative w-full max-h-[94vh] overflow-y-auto rounded-t-3xl bg-white shadow-[0_30px_60px_-20px_rgb(15_23_42/0.35)] ring-1 ring-slate-900/5 sm:max-w-md sm:rounded-2xl dark:bg-slate-950 dark:ring-white/10"
          >
            {/* Mobile sheet handle */}
            <div className="mx-auto mb-1 mt-3 h-1 w-10 rounded-full bg-slate-200 sm:hidden dark:bg-slate-700" />

            <button
              type="button"
              onClick={close}
              className="absolute right-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Gradient header */}
            <div className="relative isolate overflow-hidden px-7 pb-6 pt-8">
              <div
                className="absolute inset-0 -z-10 opacity-90"
                aria-hidden="true"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 20% 0%, rgb(167 139 250 / 0.18), transparent 55%), radial-gradient(circle at 90% 30%, rgb(244 114 182 / 0.16), transparent 55%)',
                }}
              />
              <LogoMark size="md" withWordmark={false} />
              <h2 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                {view === 'verification-sent'
                  ? 'Almost there'
                  : tab === 'signin'
                    ? 'Welcome back'
                    : 'Create your account'}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {view === 'verification-sent'
                  ? 'Verify your email to finish setting up your account.'
                  : tab === 'signin'
                    ? 'Sign in to continue to your library.'
                    : 'Build playlists, import from YouTube, and analyse your library.'}
              </p>
              {view === 'form' && reason && (
                <div className="mt-3 rounded-lg border border-violet-200 bg-violet-50/80 px-3 py-2 text-xs font-medium text-violet-700 dark:border-violet-900/60 dark:bg-violet-950/40 dark:text-violet-300">
                  {reason}
                </div>
              )}
            </div>

            <div className="px-7 pb-7">
              <AnimatePresence mode="wait">
                {view === 'verification-sent' ? (
                  <motion.div
                    key="verified"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <VerificationSentCard
                      email={pendingEmail}
                      onChangeEmail={() => {
                        setView('form');
                        setEmail(pendingEmail);
                        setPassword('');
                        setTab('signup');
                      }}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <div
                      role="tablist"
                      className="mb-6 inline-flex w-full rounded-xl bg-slate-100 p-1 dark:bg-slate-800/60"
                    >
                      {(['signin', 'signup'] as const).map((t) => (
                        <button
                          key={t}
                          role="tab"
                          type="button"
                          aria-selected={tab === t}
                          onClick={() => setTab(t)}
                          className={clsx(
                            'flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold transition-all',
                            tab === t
                              ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-900/5 dark:bg-slate-900 dark:text-slate-100 dark:ring-white/10'
                              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200',
                          )}
                        >
                          {t === 'signin' ? 'Sign in' : 'Sign up'}
                        </button>
                      ))}
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                      <div>
                        <label
                          htmlFor="auth-email"
                          className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                        >
                          Email
                        </label>
                        <input
                          id="auth-email"
                          type="email"
                          autoComplete="email"
                          autoFocus
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          required
                          className={inputCls}
                        />
                        {errors.email && (
                          <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                            {errors.email}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="auth-password"
                          className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                        >
                          Password
                        </label>
                        <input
                          id="auth-password"
                          type="password"
                          autoComplete={
                            tab === 'signin' ? 'current-password' : 'new-password'
                          }
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          required
                          className={inputCls}
                        />
                        {errors.password && (
                          <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                            {errors.password}
                          </p>
                        )}
                        {tab === 'signup' && !errors.password && (
                          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                            Minimum 6 characters.
                          </p>
                        )}
                      </div>

                      <Button
                        type="submit"
                        size="lg"
                        shimmer
                        disabled={submitting}
                        className="w-full"
                      >
                        {submitting
                          ? tab === 'signin'
                            ? 'Signing in…'
                            : 'Creating account…'
                          : tab === 'signin'
                            ? 'Sign in'
                            : 'Create account'}
                      </Button>
                    </form>

                    <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
                      {tab === 'signin' ? (
                        <>
                          New here?{' '}
                          <button
                            type="button"
                            onClick={() => setTab('signup')}
                            className="font-semibold text-violet-600 underline-offset-2 hover:underline dark:text-violet-400"
                          >
                            Create an account
                          </button>
                        </>
                      ) : (
                        <>
                          Already have an account?{' '}
                          <button
                            type="button"
                            onClick={() => setTab('signin')}
                            className="font-semibold text-violet-600 underline-offset-2 hover:underline dark:text-violet-400"
                          >
                            Sign in
                          </button>
                        </>
                      )}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
