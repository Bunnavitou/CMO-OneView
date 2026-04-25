// Thin API client. Reads the base URL from VITE_API_URL (default http://localhost:4001).
// Token is stored in localStorage under "cmo.token" by AuthContext.
import {toDisplay, toWire} from './enums';

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:4001';
const TOKEN_KEY = 'cmo.token';

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);
export const setToken = (t: string): void => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = (): void => localStorage.removeItem(TOKEN_KEY);

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export const apiFetch = async <T = unknown>(path: string, init: RequestInit = {}): Promise<T> => {
  const token = getToken();
  const headers = new Headers(init.headers);
  headers.set('content-type', 'application/json');
  if (token) headers.set('authorization', `Bearer ${token}`);

  let body = init.body;
  if (body && typeof body === 'string') {
    try {
      body = JSON.stringify(toWire(JSON.parse(body)));
    } catch {
      /* leave body as-is */
    }
  }

  const res = await fetch(`${API_URL}${path}`, {...init, headers, body});

  if (res.status === 401) {
    clearToken();
    if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
      window.location.href = '/login';
    }
  }

  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const body = (await res.json()) as {error?: string};
      if (body.error) msg = body.error;
    } catch {
      /* noop */
    }
    throw new ApiError(msg, res.status);
  }

  if (res.status === 204) return undefined as T;
  const data = await res.json();
  return toDisplay(data) as T;
};

export const api = {
  get: <T = unknown>(p: string) => apiFetch<T>(p),
  post: <T = unknown>(p: string, body: unknown) => apiFetch<T>(p, {method: 'POST', body: JSON.stringify(body)}),
  patch: <T = unknown>(p: string, body: unknown) => apiFetch<T>(p, {method: 'PATCH', body: JSON.stringify(body)}),
  delete: <T = unknown>(p: string) => apiFetch<T>(p, {method: 'DELETE'}),
};
