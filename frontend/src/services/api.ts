
import { API_URL, TOKEN_KEY } from '../config';

export class ApiError extends Error {
  status: number;
  data: Record<string, unknown>;

  constructor(message: string, status: number, data: Record<string, unknown> = {}) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/* Server wake-up support */
const WAKE_EVENT = 'lh:server-waking';
const SLOW_AFTER_MS = 3000;
const RETRY_DELAY_MS = 3000;
const IS_LOCAL_API = /localhost|127\.0\.0\.1/.test(API_URL);
const MAX_RETRIES = IS_LOCAL_API ? 0 : 20;

let wakingCount = 0;

const announce = () =>
    window.dispatchEvent(
        new CustomEvent<number>(WAKE_EVENT, { detail: wakingCount })
    );

export const onWakingChange = (callback: (waking: boolean) => void) => {
  const handler = (e: Event) =>
      callback((e as CustomEvent<number>).detail > 0);

  window.addEventListener(WAKE_EVENT, handler);
  return () => window.removeEventListener(WAKE_EVENT, handler);
};

const sleep = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));

async function fetchWithWakeUp(
    url: string,
    init: RequestInit,
    canRetry: boolean
): Promise<Response> {
  let flagged = false;

  const flag = () => {
    if (flagged) return;
    flagged = true;
    wakingCount += 1;
    announce();
  };

  const slowTimer = window.setTimeout(flag, SLOW_AFTER_MS);
  const retries = canRetry ? MAX_RETRIES : 0;

  try {
    for (let attempt = 0; ; attempt++) {
      try {
        const res = await fetch(url, init);

        if ([502, 503, 504].includes(res.status) && attempt < retries) {
          flag();
          await sleep(RETRY_DELAY_MS);
          continue;
        }

        return res;
      } catch {
        if (attempt >= retries) {
          throw new ApiError(
              'Cannot reach the server. Please try again in a moment.',
              0
          );
        }

        flag();
        await sleep(RETRY_DELAY_MS);
      }
    }
  } finally {
    window.clearTimeout(slowTimer);

    if (flagged) {
      wakingCount -= 1;
      announce();
    }
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  auth?: boolean;
  params?: Record<string, string | number | boolean | undefined>;
}

export async function request<T>(
    path: string,
    {
      method = 'GET',
      body,
      auth = false,
      params,
    }: RequestOptions = {}
): Promise<T> {
  const url = new URL(`${API_URL}${path}`);

  Object.entries(params ?? {}).forEach(([k, v]) => {
    if (v !== undefined && v !== '') {
      url.searchParams.set(k, String(v));
    }
  });

  const headers: Record<string, string> = {};
  const isForm = body instanceof FormData;

  if (body !== undefined && !isForm) {
    headers['Content-Type'] = 'application/json';
  }

  const token = tokenStore.get();

  if (auth && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetchWithWakeUp(
      url.toString(),
      {
        method,
        headers,
        body:
            body === undefined
                ? undefined
                : isForm
                    ? (body as FormData)
                    : JSON.stringify(body),
      },
      method === 'GET'
  );

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && auth) {
      window.dispatchEvent(new Event('lh:unauthorized'));
    }

    throw new ApiError(
        (data as { message?: string }).message || 'Something went wrong.',
        res.status,
        data
    );
  }

  return data as T;
}
