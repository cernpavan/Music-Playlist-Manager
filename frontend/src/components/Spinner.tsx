import { Loader2 } from 'lucide-react';
import clsx from 'clsx';

interface Props {
  className?: string;
  label?: string;
}

export function Spinner({ className, label }: Props) {
  return (
    <div className="flex flex-col items-center gap-2 text-slate-500">
      <Loader2 className={clsx('h-6 w-6 animate-spin', className)} aria-hidden="true" />
      {label && <span className="text-sm">{label}</span>}
    </div>
  );
}
