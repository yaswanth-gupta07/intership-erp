import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

let accessToken: string | null = localStorage.getItem('erp_access_token');
let refreshPromise: Promise<string | null> | null = null;

export const setAccessToken = (token: string | null, remember = true) => {
  accessToken = token;
  if (remember && token) localStorage.setItem('erp_access_token', token);
  else localStorage.removeItem('erp_access_token');
};

export const getAccessToken = () => accessToken;

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  withCredentials: true,
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const request = error.config as InternalAxiosRequestConfig & { _retried?: boolean };
    if (error.response?.status !== 401 || request?._retried || request?.url?.includes('/auth/refresh')) {
      return Promise.reject(error);
    }
    request._retried = true;
    refreshPromise ??= api
      .post('/auth/refresh')
      .then(({ data }) => {
        const token = data.data?.accessToken as string | undefined;
        setAccessToken(token ?? null);
        return token ?? null;
      })
      .catch(() => {
        setAccessToken(null);
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
    const token = await refreshPromise;
    if (!token) return Promise.reject(error);
    request.headers.Authorization = `Bearer ${token}`;
    return api(request);
  },
);

export const unwrap = <T,>(response: { data: { data: T; meta?: PaginationMeta } }) => response.data.data;

export type PaginationMeta = { page: number; limit: number; total: number; pages: number };

export async function getList<T>(
  endpoint: string,
  params: Record<string, unknown> = {},
): Promise<{ items: T[]; meta?: PaginationMeta }> {
  const { data } = await api.get(endpoint, { params });
  const payload = data.data;
  const items = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload?.items)
        ? payload.items
        : [];
  return { items, meta: data.meta || payload?.pagination || payload?.meta };
}

export function getErrorMessage(error: unknown, fallback = 'Something went wrong') {
  if (axios.isAxiosError(error)) return error.response?.data?.message || fallback;
  if (error instanceof Error) return error.message;
  return fallback;
}
