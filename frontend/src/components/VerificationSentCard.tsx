import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Mail, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from './Button';
import { useAuth } from '../lib/auth';

interface Props {
  email: string;
  onChangeEmail: () => void;
}

export function VerificationSentCard({ email, onChangeEmail }: Props) {
  const { resendVerification } = useAuth();
  const [resending, setResending] = useState(false);
  const [resentAt, setResentAt] = useState<number | null>(null);

  async function handleResend() {
    setResending(true);
    try {
      await resendVerification(email);
      setResentAt(Date.now());
      toast.success('Verification email re-sent');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Resend failed');
    } finally {
      setResending(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="space-y-5 text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{
          delay: 0.1,
          type: 'spring',
          stiffness: 320,
          damping: 18,
        }}
        className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-lg shadow-emerald-500/30"
      >
        <motion.span
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          <Check className="h-7 w-7" strokeWidth={3} />
        </motion.span>
      </motion.div>

      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Check your inbox
        </h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          We&apos;ve sent a verification email to your inbox.
          <br />
          Please verify your email address to continue.
        </p>
      </div>

      <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
        <Mail className="h-3.5 w-3.5 text-slate-500" />
        {email}
      </div>

      <div className="space-y-2">
        <Button onClick={handleResend} disabled={resending} className="w-full">
          {resending ? (
            <>
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              Resending…
            </>
          ) : (
            <>
              <RefreshCw className="h-3.5 w-3.5" />
              Resend verification email
            </>
          )}
        </Button>
        <button
          type="button"
          onClick={onChangeEmail}
          className="w-full text-xs font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
        >
          Wrong email? Change it
        </button>
      </div>

      {resentAt && (
        <motion.p
          key={resentAt}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-xs text-emerald-600 dark:text-emerald-400"
        >
          Sent again. Check your inbox &amp; spam folder.
        </motion.p>
      )}
    </motion.div>
  );
}
