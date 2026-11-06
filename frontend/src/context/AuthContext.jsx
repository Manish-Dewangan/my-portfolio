import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useLocation } from "react-router-dom";
import { adminApi } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(isAdminRoute);
  const [checked, setChecked] = useState(false);

  const checkSession = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminApi.me();
      setAdmin(data.admin || null);
    } catch {
      setAdmin(null);
    } finally {
      setLoading(false);
      setChecked(true);
    }
  }, []);

  // Only probe /api/admin/me when actually visiting /admin routes (prevents 401 console spam on public `/`)
  useEffect(() => {
    if (!isAdminRoute || checked) return;
    let active = true;
    adminApi
      .me()
      .then((data) => {
        if (active) setAdmin(data.admin || null);
      })
      .catch(() => {
        if (active) setAdmin(null);
      })
      .finally(() => {
        if (active) {
          setLoading(false);
          setChecked(true);
        }
      });
    return () => {
      active = false;
    };
  }, [isAdminRoute, checked]);

  const login = useCallback(async (email, password) => {
    const data = await adminApi.login(email, password);
    setAdmin(data.admin);
    setChecked(true);
    setLoading(false);
    return data.admin;
  }, []);

  const logout = useCallback(async () => {
    try {
      await adminApi.logout();
    } finally {
      setAdmin(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout, checkSession }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
