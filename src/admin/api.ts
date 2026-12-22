let csrfTokenMemory = '';
let onUnauthorizedCallback: (() => void) | null = null;

export const ADMIN_SYNC_CHANNEL = 'gvk_admin_sync';
export const ADMIN_SYNC_STORAGE_KEY = 'gvk_admin_sync_ts';

export function notifyAdminDataUpdated(source = 'app') {
  if (typeof window === 'undefined') return;
  try {
    if ('BroadcastChannel' in window) {
      const ch = new BroadcastChannel(ADMIN_SYNC_CHANNEL);
      ch.postMessage({ type: 'updated', source, at: Date.now() });
      ch.close();
    }
  } catch {
    // Ignore BroadcastChannel errors in restricted browsers
  }
  try {
    window.localStorage.setItem(ADMIN_SYNC_STORAGE_KEY, `${Date.now()}:${source}`);
  } catch {
    // Ignore storage quota errors
  }
}

const adminGetCache = new Map<string, any>();
const inFlightGets = new Map<string, Promise<any>>();
let mutationEpoch = 0;
let activeMutations = 0;

export function hasActiveAdminMutation(): boolean {
  return activeMutations > 0;
}

export const SESSION_WITH_OVERVIEW_PATH = '/api/admin/auth/session?withOverview=1';

interface InitialSessionPreflight {
  authenticated: boolean;
  csrfToken?: string;
  admin?: any;
  overview?: any;
}

let initialSessionPreflightPromise: Promise<InitialSessionPreflight | null> | null = null;
let initialSessionPreflightStartedAt = 0;

export function preloadInitialAdminSession(): Promise<InitialSessionPreflight | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  const now = Date.now();
  if (!initialSessionPreflightPromise || now - initialSessionPreflightStartedAt > 3000) {
    initialSessionPreflightStartedAt = now;
    initialSessionPreflightPromise = fetch(SESSION_WITH_OVERVIEW_PATH, {
      credentials: 'include',
      cache: 'no-store',
    })
      .then(async (res) => {
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.authenticated) {
          return { authenticated: false };
        }
        if (data.csrfToken) {
          csrfTokenMemory = data.csrfToken;
        }
        if (data.overview) {
          adminGetCache.set('/api/admin/overview', data.overview);
        }
        return data as InitialSessionPreflight;
      })
      .catch(() => null);
  }
  return initialSessionPreflightPromise;
}

export function consumeInitialAdminSession(): Promise<InitialSessionPreflight | null> {
  return preloadInitialAdminSession();
}

export function getCachedAdminData<T = any>(path: string): T | null {
  return adminGetCache.has(path) ? (adminGetCache.get(path) as T) : null;
}

export function setCachedAdminData(path: string, data: any) {
  adminGetCache.set(path, data);
}

export function clearAdminCache() {
  adminGetCache.clear();
  inFlightGets.clear();
  initialSessionPreflightPromise = null;
  initialSessionPreflightStartedAt = 0;
}

export function getCurrentISTMonthKey(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === 'year')?.value || String(new Date().getFullYear());
  const m = parts.find((p) => p.type === 'month')?.value || String(new Date().getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function setAdminCsrfToken(token: string) {
  csrfTokenMemory = token || '';
}

export function setOnUnauthorizedHandler(handler: () => void) {
  onUnauthorizedCallback = handler;
}

export async function adminFetch<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const isDataMutation = method !== 'GET' && method !== 'HEAD' && !path.includes('/auth/');

  if (method === 'GET' && inFlightGets.has(path)) {
    return inFlightGets.get(path) as Promise<T>;
  }

  const headers: Record<string, string> = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers as Record<string, string>),
  };

  if (method !== 'GET' && method !== 'HEAD' && csrfTokenMemory) {
    headers['X-CSRF-Token'] = csrfTokenMemory;
  }

  const startedEpoch = mutationEpoch;
  if (isDataMutation) {
    mutationEpoch += 1;
    activeMutations += 1;
    inFlightGets.clear();
  }

  const runRequest = async (): Promise<T> => {
    try {
      const res = await fetch(path, {
        ...options,
        credentials: 'include',
        cache: 'no-store',
        headers,
      });

      const data = await res.json().catch(() => ({ ok: false, error: 'Unexpected server response.' }));

      if (res.status === 401) {
        csrfTokenMemory = '';
        clearAdminCache();
        if (onUnauthorizedCallback && !path.includes('/auth/login')) {
          onUnauthorizedCallback();
        }
      }

      if (!res.ok || data.ok === false) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }

      if (method === 'GET') {
        if (mutationEpoch === startedEpoch && activeMutations === 0) {
          adminGetCache.set(path, data);
        }
      } else if (isDataMutation) {
        mutationEpoch += 1;
        inFlightGets.clear();
        notifyAdminDataUpdated('admin');
      }

      return data as T;
    } finally {
      if (isDataMutation) {
        activeMutations = Math.max(0, activeMutations - 1);
      }
    }
  };

  const promise = runRequest();
  if (method === 'GET') {
    inFlightGets.set(path, promise);
    promise.finally(() => {
      if (inFlightGets.get(path) === promise) {
        inFlightGets.delete(path);
      }
    });
  }

  return promise;
}

export async function prefetchAdminWorkspace({
  skipOverview = false,
}: { skipOverview?: boolean } = {}): Promise<void> {
  const monthKey = getCurrentISTMonthKey();
  const endpoints = [
    ...(skipOverview ? [] : ['/api/admin/overview']),
    '/api/admin/bookings?sort=created_desc',
    `/api/admin/availability?month=${monthKey}`,
    '/api/admin/enquiries?',
    '/api/admin/customers',
    '/api/admin/reports?',
    '/api/admin/activity-logs?limit=150',
    '/api/admin/settings',
  ];
  // Batch in small groups of 3 so background warmup never saturates browser HTTP sockets
  for (let i = 0; i < endpoints.length; i += 3) {
    await Promise.allSettled(endpoints.slice(i, i + 3).map((ep) => adminFetch(ep)));
  }
}

export function formatINR(amount: number): string {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

export function formatDateTimeIST(iso: string): string {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export async function downloadAdminCsv(path: string, fallbackFilename: string): Promise<void> {
  const res = await fetch(path, {
    credentials: 'include',
    cache: 'no-store',
  });
  if (res.status === 401) {
    csrfTokenMemory = '';
    clearAdminCache();
    if (onUnauthorizedCallback) {
      onUnauthorizedCallback();
    }
    throw new Error('Your administrator session has expired. Please sign in again.');
  }
  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.error || `Failed to export CSV (${res.status}).`);
  }
  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = fallbackFilename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(objectUrl);
}

export function formatShortDate(dateKey: string): string {
  if (!dateKey || !/^\d{4}-\d{2}-\d{2}/.test(dateKey)) return dateKey || '—';
  const [y, m, d] = dateKey.slice(0, 10).split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${String(d).padStart(2, '0')} ${months[m - 1]} ${y}`;
}
