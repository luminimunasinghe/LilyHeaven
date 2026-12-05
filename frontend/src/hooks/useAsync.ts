import { useCallback, useEffect, useRef, useState } from 'react';

/** Runs an async function on mount / when deps change and tracks loading + error state. */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const counter = useRef(0);

  const run = useCallback(() => {
    const id = ++counter.current;
    setLoading(true);
    setError(null);
    fn()
      .then((d) => id === counter.current && setData(d))
      .catch((e: Error) => id === counter.current && setError(e.message))
      .finally(() => id === counter.current && setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => { run(); }, [run]);
  return { data, loading, error, reload: run, setData };
}
