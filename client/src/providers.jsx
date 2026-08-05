import { createContext, useContext, useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { io } from 'socket.io-client';
import {
  api,
  clearAuthTokens,
  getAccessToken,
  setAccessToken,
  setRefreshToken,
  unwrap,
} from '@/lib/api';

const AuthContext = createContext(null);
const useAuth = () => {
  const value = useContext(AuthContext);
  if (!value) throw new Error('AuthProvider is required');
  return value;
};

const SocketContext = createContext(null);
const useSocket = () => useContext(SocketContext);

const client = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        // Prefer access token session restore
        if (getAccessToken()) {
          const me = unwrap(await api.get('/auth/me'));
          if (!cancelled) setUser(me);
          return;
        }

        // Try cookie / stored refresh quietly (no toast)
        try {
          const refreshed = unwrap(await api.post('/auth/refresh', {}));
          setAccessToken(refreshed.accessToken, true);
          if (refreshed.refreshToken) setRefreshToken(refreshed.refreshToken, true);
          if (!cancelled) setUser(refreshed.user);
        } catch {
          clearAuthTokens();
          if (!cancelled) setUser(null);
        }
      } catch {
        // Access token expired — try refresh once
        try {
          const refreshed = unwrap(await api.post('/auth/refresh', {}));
          setAccessToken(refreshed.accessToken, true);
          if (refreshed.refreshToken) setRefreshToken(refreshed.refreshToken, true);
          if (!cancelled) setUser(refreshed.user);
        } catch {
          clearAuthTokens();
          if (!cancelled) setUser(null);
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    }

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (email, password, role, remember) => {
    const result = unwrap(await api.post('/auth/login', { email, password, role }));
    setAccessToken(result.accessToken, remember);
    if (result.refreshToken) setRefreshToken(result.refreshToken, remember);
    setUser(result.user);
    return result.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout', {});
    } finally {
      clearAuthTokens();
      setUser(null);
    }
  };

  const socket = user
    ? io(import.meta.env.VITE_SOCKET_URL || undefined, {
        path: '/socket.io',
        auth: { token: getAccessToken() },
        withCredentials: true,
      })
    : null;

  useEffect(() => () => socket?.disconnect(), [socket]);

  return (
    <AuthContext.Provider value={{ user, ready, login, logout }}>
      <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
    </AuthContext.Provider>
  );
}

function Providers({ children }) {
  return (
    <QueryClientProvider client={client}>
      <AuthProvider>{children}</AuthProvider>
    </QueryClientProvider>
  );
}

export { Providers, useAuth, useSocket };
