"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { authApi } from "./api";
import { isAuthError, isNetworkError } from "./network";
import type { AuthResponse, Utilisateur } from "./types";

const TOKEN_KEY = "bibliothec_token";
const REMEMBER_KEY = "bibliothec_remember";
const USER_KEY = "bibliothec_user";

function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  const remember = localStorage.getItem(REMEMBER_KEY) !== "false";
  return remember
    ? localStorage.getItem(TOKEN_KEY)
    : sessionStorage.getItem(TOKEN_KEY);
}

function storeToken(token: string, rememberMe: boolean) {
  localStorage.setItem(REMEMBER_KEY, rememberMe ? "true" : "false");
  if (rememberMe) {
    localStorage.setItem(TOKEN_KEY, token);
    sessionStorage.removeItem(TOKEN_KEY);
  } else {
    sessionStorage.setItem(TOKEN_KEY, token);
    localStorage.removeItem(TOKEN_KEY);
  }
}

function storeUser(user: Utilisateur) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function getStoredUser(): Utilisateur | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Utilisateur;
  } catch {
    return null;
  }
}

function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REMEMBER_KEY);
}

function clearStoredUser() {
  localStorage.removeItem(USER_KEY);
}

function restoreOfflineSession(
  token: string,
  setToken: (t: string) => void,
  setUser: (u: Utilisateur) => void,
): boolean {
  const cached = getStoredUser();
  if (!cached) return false;
  setToken(token);
  setUser(cached);
  return true;
}

interface AuthContextValue {
  user: Utilisateur | null;
  token: string | null;
  loading: boolean;
  isOfflineSession: boolean;
  login: (data: AuthResponse, rememberMe?: boolean) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Utilisateur | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOfflineSession, setIsOfflineSession] = useState(false);

  const login = useCallback((data: AuthResponse, rememberMe = true) => {
    storeToken(data.accessToken, rememberMe);
    storeUser(data.utilisateur);
    setToken(data.accessToken);
    setUser(data.utilisateur);
    setIsOfflineSession(false);
  }, []);

  const logout = useCallback(() => {
    clearStoredToken();
    clearStoredUser();
    setToken(null);
    setUser(null);
    setIsOfflineSession(false);
  }, []);

  const refreshUser = useCallback(async () => {
    const stored = getStoredToken();
    if (!stored) {
      setToken(null);
      setUser(null);
      setIsOfflineSession(false);
      return;
    }

    if (!navigator.onLine) {
      if (restoreOfflineSession(stored, setToken, setUser)) {
        setIsOfflineSession(true);
      } else {
        setToken(stored);
        setUser(null);
        setIsOfflineSession(true);
      }
      return;
    }

    try {
      const me = await authApi.moi(stored);
      storeUser(me);
      setToken(stored);
      setUser(me);
      setIsOfflineSession(false);
    } catch (err) {
      if (isAuthError(err)) {
        clearStoredToken();
        clearStoredUser();
        setToken(null);
        setUser(null);
        setIsOfflineSession(false);
        return;
      }

      if (isNetworkError(err) && restoreOfflineSession(stored, setToken, setUser)) {
        setIsOfflineSession(true);
        return;
      }

      const cached = getStoredUser();
      if (cached) {
        setToken(stored);
        setUser(cached);
        setIsOfflineSession(true);
      } else {
        clearStoredToken();
        setToken(null);
        setUser(null);
        setIsOfflineSession(false);
      }
    }
  }, []);

  useEffect(() => {
    refreshUser().finally(() => setLoading(false));
  }, [refreshUser]);

  useEffect(() => {
    const onOnline = () => {
      refreshUser();
    };
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [refreshUser]);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isOfflineSession,
      login,
      logout,
      refreshUser,
      isAdmin: user?.role === "ADMIN",
    }),
    [user, token, loading, isOfflineSession, login, logout, refreshUser],
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth doit être utilisé dans AuthProvider");
  return ctx;
}
