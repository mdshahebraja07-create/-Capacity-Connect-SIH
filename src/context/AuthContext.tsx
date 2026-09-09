import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types.ts';
import { authApi, getStoredToken, setStoredToken, notificationsApi } from '../lib/api.ts';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  unreadCount: number;
  login: (email: string, pass: string) => Promise<void>;
  loginWithGoogle: (payload: {
    credential?: string;
    email?: string;
    fullName?: string;
    avatarUrl?: string;
    role?: string;
    googleId?: string;
  }) => Promise<any>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  switchPersona: (persona: 'ADMIN' | 'TRAINER' | 'TRAINEE' | 'PENDING_TRAINER') => Promise<void>;
  refreshNotifications: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(getStoredToken());
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  const fetchCurrentUser = async () => {
    try {
      const stored = getStoredToken();
      if (!stored) {
        setUser(null);
        setIsLoading(false);
        return;
      }
      const res = await authApi.getProfile();
      setUser(res.user);
      await fetchUnreadNotifications();
    } catch (err) {
      console.warn('Session expired or invalid:', err);
      setStoredToken(null);
      setToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUnreadNotifications = async () => {
    try {
      if (!getStoredToken()) return;
      const notifs = await notificationsApi.list();
      setUnreadCount(notifs.unreadCount || 0);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const login = async (email: string, pass: string) => {
    setIsLoading(true);
    try {
      const res = await authApi.login(email, pass);
      setStoredToken(res.token);
      setToken(res.token);
      setUser(res.user);
      await fetchUnreadNotifications();
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async (payload: {
    credential?: string;
    email?: string;
    fullName?: string;
    avatarUrl?: string;
    role?: string;
    googleId?: string;
  }) => {
    setIsLoading(true);
    try {
      const res = await authApi.googleAuth(payload);
      setStoredToken(res.token);
      setToken(res.token);
      setUser(res.user);
      await fetchUnreadNotifications();
      return res.user;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
    setUnreadCount(0);
  };

  const switchPersona = async (persona: 'ADMIN' | 'TRAINER' | 'TRAINEE' | 'PENDING_TRAINER') => {
    let email = '';
    let pass = '';

    switch (persona) {
      case 'ADMIN':
        email = 'admin@capacityconnect.org';
        pass = 'CapacityConnect2026!Admin';
        break;
      case 'TRAINER':
        email = 'elena.trainer@capacityconnect.org';
        pass = 'Trainer#Secure2026';
        break;
      case 'TRAINEE':
        email = 'jordan.trainee@capacityconnect.org';
        pass = 'Trainee#Secure2026';
        break;
      case 'PENDING_TRAINER':
        email = 'marcus.vance@capacityconnect.org';
        pass = 'PendingTrainer#2026';
        break;
    }

    await login(email, pass);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        unreadCount,
        login,
        loginWithGoogle,
        logout,
        refreshUser: fetchCurrentUser,
        switchPersona,
        refreshNotifications: fetchUnreadNotifications,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
