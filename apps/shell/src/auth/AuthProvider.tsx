import React, { useState, useCallback, useEffect, type PropsWithChildren } from 'react';
import type { User } from '@mfe/shared-contracts';
import { emit } from '@mfe/shared-events';
import { AuthContext } from './AuthContext';

const API_URL = process.env.API_URL || 'http://localhost:4000';
const TOKEN_KEY = 'mfe_auth_token';

function parseJwt(token: string): { sub: string; email: string; roles: string[]; exp: number } | null {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

function isTokenExpired(token: string): boolean {
  const payload = parseJwt(token);
  if (!payload) return true;
  return Date.now() >= payload.exp * 1000;
}

export const AuthProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => {
    const stored = localStorage.getItem(TOKEN_KEY);
    if (stored && !isTokenExpired(stored)) return stored;
    localStorage.removeItem(TOKEN_KEY);
    return null;
  });

  // Hydrate user from stored token on mount
  useEffect(() => {
    if (token) {
      const payload = parseJwt(token);
      if (payload) {
        setUser({ id: payload.sub, email: payload.email, roles: payload.roles, name: payload.email });
      }
    }
  }, []);

  // Broadcast auth state changes via custom events
  useEffect(() => {
    emit('auth:changed', {
      user,
      token,
      isAuthenticated: !!token && !!user,
    });
  }, [user, token]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || 'Login failed');
    }

    const { data } = await res.json();
    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    emit('auth:logout', undefined);
  }, []);

  const getToken = useCallback(() => {
    if (token && isTokenExpired(token)) {
      logout();
      return null;
    }
    return token;
  }, [token, logout]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        login,
        logout,
        getToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
