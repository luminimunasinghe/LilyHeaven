import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { onWakingChange } from '../../services/api';

/** Shown at the top of the page while the (free-hosted) API is waking up. */
export default function ServerWakeBanner() {
    const [waking, setWaking] = useState(false);
    useEffect(() => onWakingChange(setWaking), []);

    if (!waking) return null;
    return (
        <div role="status" aria-live="polite" className="fixed inset-x-0 top-0 z-[70] flex items-center justify-center gap-3 bg-powder px-4 py-3 text-sm text-ink shadow-soft">
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-deep" aria-hidden="true" />
            <span>
        <strong className="font-semibold">Getting the shop ready…</strong> It has been quiet for a while, so the first load can take up to a minute. Thanks for waiting!
      </span>
        </div>
    );
}
