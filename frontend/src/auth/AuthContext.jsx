/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "../services/authApi";

const AuthContext = createContext(null);

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("anonymous");
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await authApi.me();
      const nextUser = data.user || null;
      setUser(nextUser);
      setStatus(nextUser?.status || "anonymous");
      return nextUser;
    } catch (error) {
      if (error.status === 403 && error.data?.user) {
        setUser(error.data.user);
        setStatus(error.data.user.status);
        return error.data.user;
      }
      setUser(null);
      setStatus("anonymous");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  const login = useCallback(async (payload) => {
    const data = await authApi.login(payload);
    const nextUser = data.user || null;
    setUser(nextUser);
    setStatus(nextUser?.status || "anonymous");
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
      setStatus("anonymous");
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      status,
      loading,
      isAuthenticated: status === "ACTIVE",
      login,
      logout,
      refresh,
    }),
    [user, status, loading, login, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}