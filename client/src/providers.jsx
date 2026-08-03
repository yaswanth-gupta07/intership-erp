import { createContext, useContext, useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { io } from "socket.io-client";
import { api, getAccessToken, setAccessToken, unwrap } from "@/lib/api";
const AuthContext = createContext(null);
const useAuth = () => {
  const value = useContext(AuthContext);
  if (!value) throw new Error("AuthProvider is required");
  return value;
};
const SocketContext = createContext(null);
const useSocket = () => useContext(SocketContext);
const client = new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } } });
function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    api.get("/auth/me").then(unwrap).then(setUser).catch(() => api.post("/auth/refresh").then(unwrap).then(({ accessToken, user: user2 }) => {
      setAccessToken(accessToken);
      setUser(user2);
    }).catch(() => setAccessToken(null))).finally(() => setReady(true));
  }, []);
  const login = async (email, password, role, remember) => {
    const result = unwrap(await api.post("/auth/login", { email, password, role }));
    setAccessToken(result.accessToken, remember);
    setUser(result.user);
  };
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  };
  const socket = user ? io(import.meta.env.VITE_SOCKET_URL || void 0, { path: "/socket.io", auth: { token: getAccessToken() }, withCredentials: true }) : null;
  useEffect(() => () => {
    socket?.disconnect();
  }, [socket]);
  return <AuthContext.Provider value={{ user, ready, login, logout }}><SocketContext.Provider value={socket}>{children}</SocketContext.Provider></AuthContext.Provider>;
}
function Providers({ children }) {
  return <QueryClientProvider client={client}><AuthProvider>{children}</AuthProvider></QueryClientProvider>;
}
export {
  Providers,
  useAuth,
  useSocket
};
