import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { io, type Socket } from 'socket.io-client';
import { api, getAccessToken, setAccessToken, unwrap } from '@/lib/api';

export type Role = 'super_admin' | 'admin' | 'faculty' | 'student';
export type User = { id: string; name: string; email: string; role: Role; avatar?: string; permissions?: string[] };
type Auth = { user: User | null; ready: boolean; login: (email: string, password: string, role: Role, remember: boolean) => Promise<void>; logout: () => Promise<void> };
const AuthContext = createContext<Auth | null>(null);
export const useAuth = () => { const value = useContext(AuthContext); if (!value) throw new Error('AuthProvider is required'); return value; };
const SocketContext = createContext<Socket | null>(null);
export const useSocket = () => useContext(SocketContext);
const client = new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } } });

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null); const [ready, setReady] = useState(false);
  useEffect(() => { api.get('/auth/me').then(unwrap<User>).then(setUser).catch(() => api.post('/auth/refresh').then(unwrap<{ accessToken: string; user: User }>).then(({ accessToken, user }) => { setAccessToken(accessToken); setUser(user); }).catch(() => setAccessToken(null))).finally(() => setReady(true)); }, []);
  const login: Auth['login'] = async (email, password, role, remember) => { const result = unwrap<{ accessToken: string; user: User }>(await api.post('/auth/login', { email, password, role })); setAccessToken(result.accessToken, remember); setUser(result.user); };
  const logout = async () => { try { await api.post('/auth/logout'); } finally { setAccessToken(null); setUser(null); } };
  const socket = user ? io(import.meta.env.VITE_SOCKET_URL || undefined, { path: '/socket.io', auth: { token: getAccessToken() }, withCredentials: true }) : null;
  useEffect(() => () => { socket?.disconnect(); }, [socket]);
  return <AuthContext.Provider value={{ user, ready, login, logout }}><SocketContext.Provider value={socket}>{children}</SocketContext.Provider></AuthContext.Provider>;
}
export function Providers({ children }: { children: ReactNode }) { return <QueryClientProvider client={client}><AuthProvider>{children}</AuthProvider></QueryClientProvider>; }
