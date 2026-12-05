import type { ReactNode } from 'react';
import { AlertTriangle, PackageOpen } from 'lucide-react';

export function EmptyState({ title, message, action }: { title: string; message?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-white/60 px-6 py-14 text-center">
      <span className="mb-3 grid h-14 w-14 place-items-center rounded-full bg-pear text-deep"><PackageOpen className="h-7 w-7" /></span>
      <h3 className="text-xl">{title}</h3>
      {message && <p className="mt-1 max-w-sm text-sm text-ink-soft">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-[#efcdc8] bg-[#fdf1ef] px-6 py-12 text-center" role="alert">
      <AlertTriangle className="mb-3 h-8 w-8 text-[#b4493f]" />
      <h3 className="text-xl">We couldn’t load this</h3>
      <p className="mt-1 max-w-md text-sm text-ink-soft">{message}</p>
      {onRetry && <button onClick={onRetry} className="btn-outline mt-5">Try again</button>}
    </div>
  );
}
