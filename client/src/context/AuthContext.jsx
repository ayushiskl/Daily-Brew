import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AUTH_TOKEN_KEY } from "../api/client";
import { fetchCurrentUser, loginAccount, registerAccount } from "../api/authApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(AUTH_TOKEN_KEY) || "");
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(AUTH_TOKEN_KEY)));

  useEffect(() => {
    let active = true;
    const storedToken = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!storedToken) {
      setLoading(false);
      return;
    }

    setLoading(true);
    fetchCurrentUser()
      .then((profile) => {
        if (!active) return;
        setUser(profile);
        setToken(storedToken);
      })
      .catch(() => {
        if (!active) return;
        localStorage.removeItem(AUTH_TOKEN_KEY);
        setUser(null);
        setToken("");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async ({ email, password, expectedRole }) => {
    const result = await loginAccount({ email, password, expectedRole });
    localStorage.setItem(AUTH_TOKEN_KEY, result.token);
    setToken(result.token);
    setUser(result.user);
    return result.user;
  }, []);

  const register = useCallback(async ({ name, email, password, phone }) => {
    const result = await registerAccount({ name, email, password, phone });
    localStorage.setItem(AUTH_TOKEN_KEY, result.token);
    setToken(result.token);
    setUser(result.user);
    return result.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    setToken("");
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(user && token),
      isAdmin: user?.role === "admin",
      isCustomer: user?.role === "customer",
      login,
      register,
      logout,
    }),
    [user, token, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

const FALLBACK_AUTH = {
  user: null,
  token: "",
  loading: false,
  isAuthenticated: false,
  isAdmin: false,
  isCustomer: false,
  login: async () => {
    throw new Error("AuthProvider not mounted");
  },
  register: async () => {
    throw new Error("AuthProvider not mounted");
  },
  logout: () => {},
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  return ctx || FALLBACK_AUTH;
}
