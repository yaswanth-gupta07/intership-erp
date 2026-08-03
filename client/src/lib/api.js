import axios from "axios";
let accessToken = localStorage.getItem("erp_access_token");
let refreshPromise = null;
const setAccessToken = (token, remember = true) => {
  accessToken = token;
  if (remember && token) localStorage.setItem("erp_access_token", token);
  else localStorage.removeItem("erp_access_token");
};
const getAccessToken = () => accessToken;
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api/v1",
  withCredentials: true
});
api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;
    if (error.response?.status !== 401 || request?._retried || request?.url?.includes("/auth/refresh")) {
      return Promise.reject(error);
    }
    request._retried = true;
    refreshPromise ?? (refreshPromise = api.post("/auth/refresh").then(({ data }) => {
      const token2 = data.data?.accessToken;
      setAccessToken(token2 ?? null);
      return token2 ?? null;
    }).catch(() => {
      setAccessToken(null);
      return null;
    }).finally(() => {
      refreshPromise = null;
    }));
    const token = await refreshPromise;
    if (!token) return Promise.reject(error);
    request.headers.Authorization = `Bearer ${token}`;
    return api(request);
  }
);
const unwrap = (response) => response.data.data;
async function getList(endpoint, params = {}) {
  const { data } = await api.get(endpoint, { params });
  const payload = data.data;
  const items = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : Array.isArray(payload?.items) ? payload.items : [];
  return { items, meta: data.meta || payload?.pagination || payload?.meta };
}
function getErrorMessage(error, fallback = "Something went wrong") {
  if (axios.isAxiosError(error)) return error.response?.data?.message || fallback;
  if (error instanceof Error) return error.message;
  return fallback;
}
export {
  api,
  getAccessToken,
  getErrorMessage,
  getList,
  setAccessToken,
  unwrap
};
