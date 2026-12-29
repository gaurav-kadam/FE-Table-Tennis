import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AuthService from '../services/auth/auth.service';
import { SessionService } from '../services/auth/session.service';
import { normalizeRole } from '../config/navigation';
import { getNormalizedRole } from '../utils/roles';

export interface LoggedInUser {
  name: string;
  email: string;
  role?: {
    role_name: string;
    is_active: boolean;
  } | null;
}

type AuthContextType = {
  isLoggedIn: boolean;
  loading: boolean;
  user: LoggedInUser | null;
  login: (email: string, password: string) => Promise<void>;
  verifyOtp: (email: string, otp: string) => Promise<LoggedInUser>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<LoggedInUser | null>(null);
  const [loading, setLoading] = useState(true);

  const clearLocalAuth = useCallback(() => {
    setUser(null);
    setIsLoggedIn(false);
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const [authenticated, userData] = await Promise.all([
        AuthService.isAuthenticated(),
        AuthService.getUser<LoggedInUser>(),
      ]);
      const hasValidRole = Boolean(normalizeRole(getNormalizedRole(userData)));
      if (!authenticated || !hasValidRole) {
        await SessionService.clear({ notify: false });
        clearLocalAuth();
        return;
      }
      setIsLoggedIn(true);
      setUser(userData);
    } catch (error) {
      console.warn('Unable to restore authenticated session.', error);
      clearLocalAuth();
    } finally {
      setLoading(false);
    }
  }, [clearLocalAuth]);

  useEffect(() => {
    refreshSession();
    return SessionService.subscribe(clearLocalAuth);
  }, [refreshSession, clearLocalAuth]);

  const login = useCallback(async (email: string, password: string) => {
    await AuthService.login(email, password);
  }, []);

  const verifyOtp = useCallback(async (email: string, otp: string) => {
    const data = await AuthService.verifyOtp(email, otp);
    const hasValidRole = Boolean(normalizeRole(getNormalizedRole(data.user)));
    if (!data.user || !hasValidRole) {
      await SessionService.clear({ notify: false });
      clearLocalAuth();
      throw new Error('Login succeeded without a valid user role.');
    }
    setUser(data.user);
    setIsLoggedIn(true);
    return data.user;
  }, [clearLocalAuth]);

  const logout = useCallback(async () => {
    await AuthService.logout();
    clearLocalAuth();
  }, [clearLocalAuth]);

  const value = useMemo(() => ({
    isLoggedIn,
    loading,
    user,
    login,
    verifyOtp,
    logout,
    refreshSession,
  }), [isLoggedIn, loading, user, login, verifyOtp, logout, refreshSession]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
