import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { User } from '../types';
import { getMe, login as loginApi, register as registerApi } from '../api/auth';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (username: string, email: string, pass: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [loading, setLoading] = useState<boolean>(true);

  const refreshUser = useCallback(async () => {
    const storedToken = localStorage.getItem('token');
    if (!storedToken) {
      setUser(null);
      setToken(null);
      return;
    }
    try {
      const res = await getMe();
      setUser(res.data);
      setToken(storedToken);
    } catch (err: any) {
      // Only wipe token if backend explicitly returned 401 (expired/invalid).
      // Temporary network errors should NOT log the user out.
      if (err?.response?.status === 401) {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
      }
    }
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      await refreshUser();
      setLoading(false);
    };
    initAuth();
  }, [refreshUser]);

  useEffect(() => {
    const handleExpired = (e: Event) => {
      const msg = (e as CustomEvent<string>).detail || 'Session expired. Please log in again.';
      setToken(null);
      setUser(null);
      toast.error(msg);
    };
    window.addEventListener('ce:auth-expired', handleExpired);
    return () => window.removeEventListener('ce:auth-expired', handleExpired);
  }, []);

  const login = async (email: string, pass: string) => {
    const res = await loginApi(email, pass);
    const { access_token, user: loggedUser } = res.data;
    localStorage.setItem('token', access_token);
    setToken(access_token);
    setUser(loggedUser);
  };

  const register = async (username: string, email: string, pass: string) => {
    const res = await registerApi(username, email, pass);
    const { access_token, user: registeredUser } = res.data;
    localStorage.setItem('token', access_token);
    setToken(access_token);
    setUser(registeredUser);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        refreshUser,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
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
