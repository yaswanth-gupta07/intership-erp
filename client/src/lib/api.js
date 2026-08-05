import axios from 'axios';

const ACCESS_KEY = 'erp_access_token';
const REFRESH_KEY = 'erp_refresh_token';

let accessToken = localStorage.getItem(ACCESS_KEY);
let refreshToken = localStorage.getItem(REFRESH_KEY);
let refreshPromise = null;

export const setAccessToken = (token, remember = true) => {
  accessToken = token;
  if (remember && token) localStorage.setItem(ACCESS_KEY, token);
  else localStorage.removeItem(ACCESS_KEY);
};

export const setRefreshToken = (token, remember = true) => {
  refreshToken = token;
  if (remember && token) localStorage.setItem(REFRESH_KEY, token);
  else localStorage.removeItem(REFRESH_KEY);
};

export const clearAuthTokens = () => {
  accessToken = null;
  refreshToken = null;
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
};

export const getAccessToken = () => accessToken;
export const getRefreshToken = () => refreshToken;

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

async function refreshAccessToken() {
  const body = refreshToken ? { refreshToken } : {};
  const { data } = await api.post('/auth/refresh', body);
  const nextAccess = data.data?.accessToken ?? null;
  const nextRefresh = data.data?.refreshToken ?? null;
  const remember = Boolean(localStorage.getItem(ACCESS_KEY) || localStorage.getItem(REFRESH_KEY));
  setAccessToken(nextAccess, remember || Boolean(nextAccess));
  if (nextRefresh) setRefreshToken(nextRefresh, remember || Boolean(nextRefresh));
  return nextAccess;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;
    if (
      error.response?.status !== 401 ||
      request?._retried ||
      request?.url?.includes('/auth/login') ||
      request?.url?.includes('/auth/refresh') ||
      request?.url?.includes('/auth/forgot-password') ||
      request?.url?.includes('/auth/reset-password')
    ) {
      return Promise.reject(error);
    }

    request._retried = true;
    refreshPromise ??= refreshAccessToken()
      .catch(() => {
        clearAuthTokens();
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

export const unwrap = (response) => response.data.data;

export async function getList(endpoint, params = {}) {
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

export function getErrorMessage(error, fallback = 'Something went wrong') {
  if (axios.isAxiosError(error)) return error.response?.data?.message || fallback;
  if (error instanceof Error) return error.message;
  return fallback;
}
